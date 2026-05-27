"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { lcd, type SessionState } from "@/lib/client/api";
import type { AppSettings } from "@/lib/types";

type SessionContextValue = {
  state: SessionState | null;
  settings: AppSettings | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setSessionId: (id: string | null) => void;
  sessionId: string | null;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({
  children,
  initialSessionId,
}: {
  children: ReactNode;
  initialSessionId?: string | null;
}) {
  const [sessionId, setSessionId] = useState<string | null>(
    initialSessionId ?? null
  );
  const [state, setState] = useState<SessionState | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!sessionId) {
      setState(null);
      setLoading(false);
      return;
    }
    const loaded = await lcd().sessions.load(sessionId);
    setState(loaded);
    setLoading(false);
  }, [sessionId]);

  useEffect(() => {
    void lcd().settings.get().then(setSettings);
  }, []);

  useEffect(() => {
    setLoading(true);
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!sessionId) return;
    const unsub = lcd().sessions.onUpdated((s) => {
      if (s.session.id === sessionId) setState(s);
    });
    return unsub;
  }, [sessionId]);

  return (
    <SessionContext.Provider
      value={{
        state,
        settings,
        loading,
        refresh,
        setSessionId,
        sessionId,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
