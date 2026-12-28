import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

import { api } from "./api";
import { emptyProject, ProjectData } from "./data";
import { Lang, translate } from "./i18n";
import { storage } from "./utils/storage";

export type Rect = { x: number; y: number; w: number; h: number };
type Toast = { msg: string; tone: "success" | "error" | "info" } | null;
export type AiProvider = "gemini" | "claude" | "openai";
type Prefs = { lang: Lang; onboarded: boolean; tourDone: boolean; tourStep: number; showTips: boolean; aiProvider: AiProvider; emailUpdates: boolean; reminders: boolean };

const DEFAULT: Prefs = { lang: "en", onboarded: false, tourDone: false, tourStep: 0, showTips: true, aiProvider: "gemini", emailUpdates: true, reminders: true };

type Ctx = {
  ready: boolean;
  prefs: Prefs;
  setPref: (p: Partial<Prefs>) => void;
  t: (k: string, v?: Record<string, string | number>) => string;
  tour: { active: boolean; step: number; done: boolean };
  startTour: (resume?: boolean) => void;
  setTourStep: (s: number) => void;
  endTour: (completed: boolean) => void;
  closeTour: () => void;
  rects: Record<string, Rect>;
  setRect: (id: string, r: Rect) => void;
  toast: Toast;
  showToast: (msg: string, tone?: "success" | "error" | "info") => void;
  drawer: boolean;
  setDrawer: (v: boolean) => void;
  createProject: (data?: ProjectData) => Promise<void>;
};

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  const [tour, setTour] = useState({ active: false, step: 0, done: false });
  const [rects, setRects] = useState<Record<string, Rect>>({});
  const [toast, setToast] = useState<Toast>(null);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    storage.getItem<Prefs>("prefs", DEFAULT).then((p) => {
      setPrefs({ ...DEFAULT, ...p });
      setReady(true);
    });
  }, []);

  const setPref = useCallback((p: Partial<Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...p };
      storage.setItem("prefs", next);
      return next;
    });
  }, []);

  const t = useCallback((k: string, v?: Record<string, string | number>) => translate(prefs.lang, k, v), [prefs.lang]);

  const showToast = useCallback((msg: string, tone: "success" | "error" | "info" = "success") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 2600);
  }, []);

  const startTour = (resume = false) => setTour({ active: true, step: resume ? prefs.tourStep : 0, done: false });
  const setTourStep = (s: number) => {
    setTour((x) => ({ ...x, step: s }));
    setPref({ tourStep: s });
  };
  const endTour = (completed: boolean) => {
    if (completed) {
      setTour({ active: true, step: 0, done: true });
      setPref({ tourDone: true, tourStep: 0 });
    } else setTour({ active: false, step: 0, done: false });
  };
  const closeTour = () => setTour({ active: false, step: 0, done: false });
  const setRect = useCallback((id: string, r: Rect) => setRects((p) => ({ ...p, [id]: r })), []);

  const creating = useRef(false);
  const createProject = async (data?: ProjectData) => {
    if (creating.current) return;
    creating.current = true;
    try {
      const row = await api.create(data ?? emptyProject());
      qc.setQueryData(["project", row.id], row);
      qc.invalidateQueries({ queryKey: ["projects"] });
      router.push(`/wizard/${row.id}`);
    } catch {
      showToast(translate(prefs.lang, "loadError"), "error");
    } finally {
      creating.current = false;
    }
  };

  return (
    <AppCtx.Provider
      value={{ ready, prefs, setPref, t, tour, startTour, setTourStep, endTour, closeTour, rects, setRect, toast, showToast, drawer, setDrawer, createProject }}
    >
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  return useContext(AppCtx)!;
}
