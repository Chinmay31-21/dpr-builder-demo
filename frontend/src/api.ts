import { useQuery } from "@tanstack/react-query";
import { fetch as expoFetch } from "expo/fetch";
import { Platform } from "react-native";

import type { ProjectData } from "./data";

const BASE = `${process.env.EXPO_PUBLIC_BACKEND_URL}/api`;

export type ProjectRow = { id: string; data: ProjectData; created_at: string; updated_at: string };
export type User = { user_id: string; email: string; name: string; picture: string };

let token: string | null = null;
let onUnauthorized: () => void = () => {};
export const setToken = (t: string | null) => (token = t);
export const setUnauthorizedHandler = (fn: () => void) => (onUnauthorized = fn);

const headers = (json: boolean): Record<string, string> => ({
  ...(json ? { "Content-Type": "application/json" } : {}),
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

async function req<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { method, headers: headers(!!body), body: body ? JSON.stringify(body) : undefined });
  if (res.status === 401) {
    onUnauthorized();
    throw new Error("Session expired");
  }
  if (!res.ok) throw new Error((await res.text()) || `Request failed (${res.status})`);
  return res.json();
}

export const api = {
  exchangeSession: (session_id: string) => req<{ session_token: string; user: User }>("/auth/session", "POST", { session_id }),
  me: () => req<User>("/auth/me"),
  logout: () => req("/auth/logout", "POST"),
  list: () => req<ProjectRow[]>("/projects"),
  paymentStatus: (projectId: string) => req<{ paid: boolean; amount: number; currency: string }>(`/payments/status/${projectId}`),
  createOrder: (project_id: string) => req<{ key_id: string; order_id: string; amount: number; currency: string }>("/payments/order", "POST", { project_id }),
  verifyPayment: (body: Record<string, string>) => req<{ ok: boolean }>("/payments/verify", "POST", body),
  get: (id: string) => req<ProjectRow>(`/projects/${id}`),
  create: (data: ProjectData) => req<ProjectRow>("/projects", "POST", { data }),
  update: (id: string, data: ProjectData) => req<ProjectRow>(`/projects/${id}`, "PUT", { data }),
  remove: (id: string) => req(`/projects/${id}`, "DELETE"),
  duplicate: (id: string) => req<ProjectRow>(`/projects/${id}/duplicate`, "POST"),
  seed: (projects: ProjectData[]) => req("/projects/seed", "POST", { projects }),
};

export function useProjects() {
  return useQuery({ queryKey: ["projects"], queryFn: api.list });
}

// Streams Gemini text from an SSE endpoint, calling onDelta for every chunk.
export async function streamAI(path: string, body: unknown, onDelta: (t: string) => void) {
  const f: any = Platform.OS === "web" ? fetch : expoFetch;
  const res = await f(`${BASE}${path}`, { method: "POST", headers: headers(true), body: JSON.stringify(body) });
  if (res.status === 401) onUnauthorized();
  if (!res.ok) throw new Error(`AI request failed (${res.status})`);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const parts = buf.split("\n\n");
    buf = parts.pop() ?? "";
    for (const p of parts) {
      const line = p.replace(/^data: /, "").trim();
      if (line === "[DONE]") return;
      const msg = JSON.parse(line);
      if (msg.error) throw new Error(msg.error);
      onDelta(msg.t);
    }
  }
}
