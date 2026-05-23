import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Brief } from "./brief-types";

const STORAGE_KEY = "decoder.brief.v1";

interface BriefStore {
  brief: Brief | null;
  setBrief: (b: Brief | null) => void;
  clear: () => void;
}

const Ctx = createContext<BriefStore | null>(null);

export function BriefProvider({ children }: { children: ReactNode }) {
  const [brief, setBriefState] = useState<Brief | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) setBriefState(JSON.parse(raw) as Brief);
    } catch {
      /* ignore */
    }
  }, []);

  const setBrief = useCallback((b: Brief | null) => {
    setBriefState(b);
    if (typeof window === "undefined") return;
    if (b) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(b));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  const clear = useCallback(() => setBrief(null), [setBrief]);

  const value = useMemo(() => ({ brief, setBrief, clear }), [brief, setBrief, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBrief(): BriefStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBrief must be used inside BriefProvider");
  return v;
}