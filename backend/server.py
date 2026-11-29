import asyncio
import hashlib
import hmac
import json
import logging
import os
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Optional
from uuid import UUID

import httpx
import razorpay
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, StreamDone, TextDelta, UserMessage
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from pymongo import ASCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware
from supabase import Client, create_client

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

mongo = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = mongo[os.environ["DB_NAME"]]

EMERGENT_AUTH_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"
AI_MODELS = {
    "gemini": ("gemini", "gemini-3-flash-preview"),
    "claude": ("anthropic", "claude-sonnet-4-6"),
    "openai": ("openai", "gpt-5.4"),
}
COLUMNS = "id,data,created_at,updated_at"
_client: Optional[Client] = None


def sb() -> Client:
    global _client
    if _client is None:
        url, key = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_SECRET_KEY")
        if not url or not key:
            raise HTTPException(status_code=503, detail="Supabase is not configured")
        _client = create_client(url, key)
    return _client


def table():
    return sb().table("projects")


PROJECTS_DDL = """
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  mock_user_id text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_owner_updated on public.projects (mock_user_id, updated_at desc);
alter table public.projects enable row level security;
notify pgrst, 'reload schema';
"""


def ensure_projects_table() -> None:
    """One-time migration so the user never has to open the Supabase SQL editor."""
    import psycopg

    try:
        with psycopg.connect(os.environ["SUPABASE_DB_URL"], autocommit=True, connect_timeout=10) as conn:
            conn.execute(PROJECTS_DDL)
        logger.info("Supabase projects table ready")
    except Exception as exc:
        logger.error("Supabase migration failed: %s", exc)


def now() -> datetime:
    return datetime.now(timezone.utc)


# ---------- models ----------
class User(BaseModel):
    user_id: str
    email: str
    name: str = ""
    picture: str = ""


class SessionBody(BaseModel):
    session_id: str


class ProjectBody(BaseModel):
    data: dict[str, Any] = Field(default_factory=dict)


class SeedBody(BaseModel):
    projects: list[dict[str, Any]] = Field(default_factory=list)


class DescribeBody(BaseModel):
    projectName: str = ""
    activity: str = ""
    industry: str = ""
    location: str = ""
    notes: str = ""
    lang: str = "en"
    provider: str = "gemini"


class AskBody(BaseModel):
    question: str = Field(min_length=2, max_length=600)
    lang: str = "en"
    provider: str = "gemini"


class OrderBody(BaseModel):
    project_id: UUID


class VerifyBody(BaseModel):
    order_id: str
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str


# ---------- auth ----------
async def current_user(request: Request) -> User:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    sess = await db.user_sessions.find_one({"session_token": auth[7:]}, {"_id": 0})
    if not sess:
        raise HTTPException(status_code=401, detail="Session not found")
    exp = sess["expires_at"]
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < now():
        raise HTTPException(status_code=401, detail="Session expired")
    user = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)


app = FastAPI(title="Project Report Assistant API")


@app.get("/health", include_in_schema=False)
@app.head("/health", include_in_schema=False)
async def health():
    return {"status": "ok"}


api = APIRouter(prefix="/api")


@api.get("/")
async def root():
    return {"message": "Project Report Assistant API"}


@api.post("/auth/session")
async def auth_session(body: SessionBody):
    async with httpx.AsyncClient(timeout=20) as c:
        r = await c.get(EMERGENT_AUTH_URL, headers={"X-Session-ID": body.session_id})
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    info = r.json()
    email = info["email"]
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"user_id": user_id}, {"$set": {"name": info.get("name", ""), "picture": info.get("picture", "")}})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one(
            {"user_id": user_id, "email": email, "name": info.get("name", ""), "picture": info.get("picture", ""), "seeded": False, "created_at": now()}
        )
    token = info["session_token"]
    await db.user_sessions.insert_one({"session_token": token, "user_id": user_id, "expires_at": now() + timedelta(days=7), "created_at": now()})
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"session_token": token, "user": User(**user).model_dump()}


@api.get("/auth/me")
async def auth_me(user: User = Depends(current_user)):
    return user


@api.post("/auth/logout")
async def auth_logout(request: Request):
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        await db.user_sessions.delete_one({"session_token": auth[7:]})
    return {"ok": True}


# ---------- projects (Supabase) ----------
def _get(project_id: UUID, user_id: str):
    res = table().select(COLUMNS).eq("id", str(project_id)).eq("mock_user_id", user_id).limit(1).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Project not found")
    return res.data[0]


@api.get("/projects")
def list_projects(user: User = Depends(current_user)):
    res = table().select(COLUMNS).eq("mock_user_id", user.user_id).order("updated_at", desc=True).execute()
    return res.data or []


@api.post("/projects/seed")
async def seed_projects(body: SeedBody, user: User = Depends(current_user)):
    doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "seeded": 1})
    if doc and doc.get("seeded"):
        return {"seeded": 0}
    rows = [{"mock_user_id": user.user_id, "data": p} for p in body.projects]
    existing = await asyncio.to_thread(lambda: table().select("id").eq("mock_user_id", user.user_id).limit(1).execute())
    if rows and not existing.data:
        await asyncio.to_thread(lambda: table().insert(rows).execute())
    await db.users.update_one({"user_id": user.user_id}, {"$set": {"seeded": True}})
    return {"seeded": len(rows) if not existing.data else 0}


@api.post("/projects")
def create_project(body: ProjectBody, user: User = Depends(current_user)):
    return table().insert({"mock_user_id": user.user_id, "data": body.data}).execute().data[0]


@api.get("/projects/{project_id}")
def get_project(project_id: UUID, user: User = Depends(current_user)):
    return _get(project_id, user.user_id)


@api.put("/projects/{project_id}")
def update_project(project_id: UUID, body: ProjectBody, user: User = Depends(current_user)):
    _get(project_id, user.user_id)
    res = (
        table()
        .update({"data": body.data, "updated_at": now().isoformat()})
        .eq("id", str(project_id))
        .eq("mock_user_id", user.user_id)
        .execute()
    )
    return res.data[0]


@api.delete("/projects/{project_id}")
def delete_project(project_id: UUID, user: User = Depends(current_user)):
    _get(project_id, user.user_id)
    table().delete().eq("id", str(project_id)).eq("mock_user_id", user.user_id).execute()
    return {"deleted": True}


@api.post("/projects/{project_id}/duplicate")
def duplicate_project(project_id: UUID, user: User = Depends(current_user)):
    data = dict(_get(project_id, user.user_id)["data"])
    data["name"] = f"{data.get('name', 'Project')} (Copy)"
    if isinstance(data.get("business"), dict) and data["business"].get("projectName"):
        data["business"] = {**data["business"], "projectName": f"{data['business']['projectName']} (Copy)"}
    data["status"] = "Draft"
    return table().insert({"mock_user_id": user.user_id, "data": data}).execute().data[0]


# ---------- AI (Gemini) ----------
def _lang(code: str) -> str:
    return "Marathi (Devanagari script)" if code == "mr" else "English"


def _stream(provider: str, system: str, prompt: str, on_done=None):
    model = AI_MODELS.get(provider, AI_MODELS["gemini"])
    chat = LlmChat(api_key=os.environ["EMERGENT_LLM_KEY"], session_id=f"ai_{uuid.uuid4().hex}", system_message=system).with_model(*model)

    async def gen():
        full = ""
        try:
            async for ev in chat.stream_message(UserMessage(text=prompt)):
                if isinstance(ev, TextDelta):
                    full += ev.content
                    yield f"data: {json.dumps({'t': ev.content})}\n\n"
                elif isinstance(ev, StreamDone):
                    break
            if on_done:
                await on_done(full)
        except Exception as exc:  # surface a readable error to the client
            logger.error("AI stream failed: %s", exc)
            yield f"data: {json.dumps({'error': 'AI is unavailable right now. Please try again.'})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


@api.post("/ai/describe")
async def ai_describe(body: DescribeBody, user: User = Depends(current_user)):
    system = (
        "You write short, plain-language business descriptions for a Detailed Project Report (DPR) under Maharashtra's "
        "CMEGP scheme. Write 3-4 sentences describing what the business will do, its products or services and target "
        "customers. Do not invent numbers, costs, subsidy amounts or eligibility claims. No headings, no bullet points. "
        f"Respond only in {_lang(body.lang)}."
    )
    prompt = (
        f"Business name: {body.projectName or 'not given'}\nActivity: {body.activity or 'not given'}\n"
        f"Industry: {body.industry or 'not given'}\nLocation: {body.location or 'Maharashtra'}\n"
        f"Applicant's own notes: {body.notes or 'none'}"
    )
    return _stream(body.provider, system, prompt)


@api.post("/ai/ask")
async def ai_ask(body: AskBody, user: User = Depends(current_user)):
    system = (
        "You are a friendly helper inside 'Project Report Assistant', an app for first-time entrepreneurs in Maharashtra "
        "preparing a Detailed Project Report (DPR) for the CMEGP scheme. Explain in very simple words, under 130 words. "
        "Never state subsidy percentages, eligibility limits or scheme rules as definite facts; say they must be verified "
        "with the current official CMEGP guidelines, the DIC or KVIB office. Plain text only, short paragraphs. "
        f"Respond only in {_lang(body.lang)}."
    )

    async def save(answer: str):
        await db.ai_messages.insert_one(
            {"id": uuid.uuid4().hex, "user_id": user.user_id, "question": body.question, "answer": answer, "lang": body.lang, "created_at": now()}
        )

    return _stream(body.provider, system, body.question, save)


# ---------- payments (Razorpay) ----------
def rzp() -> razorpay.Client:
    key_id, secret = os.environ.get("RAZORPAY_KEY_ID"), os.environ.get("RAZORPAY_KEY_SECRET")
    if not key_id or not secret:
        raise HTTPException(status_code=503, detail="Payments are not configured yet")
    return razorpay.Client(auth=(key_id, secret))


@api.get("/payments/status/{project_id}")
async def payment_status(project_id: UUID, user: User = Depends(current_user)):
    paid = await db.payment_orders.find_one({"user_id": user.user_id, "project_id": str(project_id), "status": "paid"}, {"_id": 0, "order_id": 1})
    return {"paid": bool(paid), "amount": int(os.environ["REVIEW_FEE_PAISE"]), "currency": "INR"}


@api.post("/payments/order")
async def create_order(body: OrderBody, user: User = Depends(current_user)):
    client = rzp()
    await asyncio.to_thread(_get, body.project_id, user.user_id)
    amount = int(os.environ["REVIEW_FEE_PAISE"])
    receipt = f"rcpt_{uuid.uuid4().hex[:30]}"
    order = await asyncio.to_thread(
        client.order.create,
        {"amount": amount, "currency": "INR", "receipt": receipt, "notes": {"product": "expert_review", "project_id": str(body.project_id)}},
    )
    await db.payment_orders.insert_one(
        {"order_id": order["id"], "receipt": receipt, "user_id": user.user_id, "project_id": str(body.project_id), "product": "expert_review",
         "amount": amount, "currency": "INR", "status": "created", "created_at": now()}
    )
    return {"key_id": os.environ["RAZORPAY_KEY_ID"], "order_id": order["id"], "amount": amount, "currency": "INR"}


@api.post("/payments/verify")
async def verify_payment(body: VerifyBody, user: User = Depends(current_user)):
    saved = await db.payment_orders.find_one({"order_id": body.order_id, "user_id": user.user_id}, {"_id": 0})
    if not saved:
        raise HTTPException(status_code=404, detail="Order not found")
    if body.razorpay_order_id != saved["order_id"]:
        raise HTTPException(status_code=400, detail="Order mismatch")
    expected = hmac.new(os.environ["RAZORPAY_KEY_SECRET"].encode(), f"{saved['order_id']}|{body.razorpay_payment_id}".encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, body.razorpay_signature):
        raise HTTPException(status_code=400, detail="Invalid payment signature")
    payment = await asyncio.to_thread(rzp().payment.fetch, body.razorpay_payment_id)
    if payment.get("order_id") != saved["order_id"] or payment.get("amount") != saved["amount"] or payment.get("currency") != saved["currency"]:
        raise HTTPException(status_code=400, detail="Payment does not match order")
    await db.payment_orders.update_one(
        {"order_id": saved["order_id"], "status": {"$ne": "paid"}},
        {"$set": {"status": "paid", "payment_id": body.razorpay_payment_id, "paid_at": now()}},
    )
    return {"ok": True, "status": "paid"}


app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

INDEXES: dict[str, list[IndexModel]] = {
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True), IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
    "user_sessions": [
        IndexModel([("session_token", ASCENDING)], name="session_token", unique=True),
        IndexModel([("user_id", ASCENDING)], name="user_id"),
        IndexModel([("expires_at", ASCENDING)], name="expires_ttl", expireAfterSeconds=0),
    ],
    "payment_orders": [IndexModel([("order_id", ASCENDING)], name="order_id", unique=True), IndexModel([("user_id", ASCENDING), ("project_id", ASCENDING)], name="user_project")],
    "ai_messages": [IndexModel([("user_id", ASCENDING), ("created_at", ASCENDING)], name="user_created")],
}


@app.on_event("startup")
async def ensure_indexes():
    if os.environ.get("SUPABASE_DB_URL"):
        await asyncio.to_thread(ensure_projects_table)
    for coll, models in INDEXES.items():
        for m in models:
            try:
                await db[coll].create_indexes([m])
            except Exception as exc:
                logger.error("index %s.%s: %s", coll, m.document["name"], exc)


@app.on_event("shutdown")
async def shutdown():
    mongo.close()
