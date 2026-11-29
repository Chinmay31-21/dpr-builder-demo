import { useQueryClient } from "@tanstack/react-query";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

import { api, setToken, setUnauthorizedHandler, User } from "./api";
import { SEED_PROJECTS } from "./data";
import { storage } from "./utils/storage";

WebBrowser.maybeCompleteAuthSession();

const TOKEN_KEY = "auth_token";
const AUTH_URL = "https://auth.emergentagent.com/?redirect=";

type AuthCtx = { user: User | null; loading: boolean; signingIn: boolean; error: string | null; login: () => Promise<void>; logout: () => Promise<void> };
const Ctx = createContext<AuthCtx | null>(null);

const extractSessionId = (url?: string | null) => url?.match(/[?#&]session_id=([^&#]+)/)?.[1] ?? null;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sent = useRef(new Set<string>());

  const clear = useCallback(async () => {
    await storage.secureRemove(TOKEN_KEY);
    setToken(null);
    setUser(null);
    qc.clear();
  }, [qc]);

  const afterLogin = useCallback(
    async (u: User) => {
      setUser(u);
      api.seed(SEED_PROJECTS).then(() => qc.invalidateQueries({ queryKey: ["projects"] })).catch(() => {});
    },
    [qc],
  );

  const exchange = useCallback(
    async (sessionId: string) => {
      if (sent.current.has(sessionId)) return true;
      sent.current.add(sessionId);
      setSigningIn(true);
      setError(null);
      try {
        const res = await api.exchangeSession(sessionId);
        await storage.secureSet(TOKEN_KEY, res.session_token);
        setToken(res.session_token);
        await afterLogin(res.user);
        if (Platform.OS === "web") {
          const url = new URL(window.location.href);
          url.searchParams.delete("session_id");
          const hash = url.hash.replace(/^#/, "").split("&").filter((p) => p && !p.startsWith("session_id=")).join("&");
          url.hash = hash;
          window.history.replaceState(window.history.state, "", url.toString());
        }
        return true;
      } catch {
        setError("Sign-in failed. Please try again.");
        return false;
      } finally {
        setSigningIn(false);
      }
    },
    [afterLogin],
  );

  useEffect(() => {
    setUnauthorizedHandler(() => void clear());
    let sub: { remove: () => void } | undefined;
    (async () => {
      const initial = Platform.OS === "web" ? window.location.href : await Linking.getInitialURL();
      const sid = extractSessionId(initial);
      if (sid && (await exchange(sid))) {
        setLoading(false);
        return;
      }
      const saved = await storage.secureGet<string | null>(TOKEN_KEY, null);
      if (saved) {
        setToken(saved);
        try {
          await afterLogin(await api.me());
        } catch {
          await clear();
        }
      }
      setLoading(false);
    })();
    if (Platform.OS !== "web") {
      sub = Linking.addEventListener("url", ({ url }) => {
        const sid = extractSessionId(url);
        if (sid) exchange(sid);
      });
    }
    return () => sub?.remove();
  }, [afterLogin, clear, exchange]);

  const login = async () => {
    setError(null);
    if (Platform.OS === "web") {
      const redirect = window.location.origin + "/";
      window.location.href = AUTH_URL + encodeURIComponent(redirect);
      return;
    }
    const redirect = Linking.createURL("");
    let captured: string | null = null;
    const listener = Linking.addEventListener("url", ({ url }) => (captured = url));
    try {
      const result = await WebBrowser.openAuthSessionAsync(AUTH_URL + encodeURIComponent(redirect), redirect);
      const url = (result.type === "success" ? result.url : null) ?? captured ?? (await Linking.getInitialURL());
      const sid = extractSessionId(url);
      if (sid) await exchange(sid);
    } finally {
      listener.remove();
    }
  };

  const logout = async () => {
    await api.logout().catch(() => {});
    await clear();
  };

  return <Ctx.Provider value={{ user, loading, signingIn, error, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx)!;
