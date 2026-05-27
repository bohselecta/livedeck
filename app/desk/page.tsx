"use client";

import { Suspense, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionProvider, useSession } from "@/lib/client/session-context";
import { SourceBar } from "@/components/desk/source-bar";
import { InboxPanel } from "@/components/desk/inbox-panel";
import { QueuePanel } from "@/components/desk/queue-panel";
import { ScriptPanel } from "@/components/desk/script-panel";
import { ManualPaste } from "@/components/desk/manual-paste";
import { ImportErrorsPanel } from "@/components/desk/import-errors";
import { TikTokConnect } from "@/components/desk/tiktok-connect";
import { lcd } from "@/lib/client/api";

function DeskContent() {
  const { state, loading, sessionId } = useSession();
  const router = useRouter();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!sessionId || !state) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable) {
        return;
      }
      if (e.key === "b" || e.key === "B") {
        if (!e.metaKey && !e.ctrlKey) {
          void lcd().batches.startCatchUp(sessionId).catch(() => {});
        }
      }
      if (e.key === " " && !e.metaKey && !e.ctrlKey) {
        const active = state.batches.find((b) => b.status === "active");
        if (active) {
          e.preventDefault();
          void lcd().batches.markRead(sessionId, active.id);
        }
      }
    },
    [sessionId, state]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading session…
      </main>
    );
  }

  if (!state || !sessionId) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <button
          type="button"
          className="text-[var(--accent)]"
          onClick={() => router.push("/welcome")}
        >
          No session — return to welcome
        </button>
      </main>
    );
  }

  const showTikTok = state.session.sourceMode === "tiktok_experimental";
  const showManual =
    state.session.sourceMode === "manual" ||
    state.session.sourceMode === "import";

  return (
    <div className="min-h-screen flex flex-col">
      <SourceBar state={state} />
      {showTikTok && <TikTokConnect sessionId={sessionId} />}
      <ImportErrorsPanel errors={state.importErrors} sessionId={sessionId} />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-3 p-3 min-h-0">
        <InboxPanel state={state} sessionId={sessionId} />
        <QueuePanel state={state} sessionId={sessionId} />
        <ScriptPanel state={state} sessionId={sessionId} />
      </div>
      {(showManual || state.session.sourceMode === "demo") && (
        <ManualPaste sessionId={sessionId} />
      )}
      <nav className="flex gap-4 p-3 text-sm border-t border-[var(--border-subtle)]">
        <button type="button" onClick={() => router.push("/welcome")}>
          ← Home
        </button>
        <button
          type="button"
          onClick={() => router.push(`/settings?session=${sessionId}`)}
        >
          Settings
        </button>
        <button
          type="button"
          onClick={() => void lcd().sessions.export(sessionId, "json")}
        >
          Export JSON
        </button>
      </nav>
    </div>
  );
}

function DeskWithParams() {
  const params = useSearchParams();
  const sessionId = params.get("session");
  return (
    <SessionProvider initialSessionId={sessionId}>
      <DeskContent />
    </SessionProvider>
  );
}

export default function DeskPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          Loading…
        </main>
      }
    >
      <DeskWithParams />
    </Suspense>
  );
}
