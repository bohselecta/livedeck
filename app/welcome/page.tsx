"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { lcd } from "@/lib/client/api";

export default function WelcomePage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start(mode: "demo" | "manual" | "import" | "tiktok_experimental") {
    setBusy(true);
    setError(null);
    try {
      const state = await lcd().sessions.create({ sourceMode: mode });
      router.push(`/desk?session=${state.session.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start session");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-lg w-full text-center space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">LIVE Comment Desk</h1>
          <p className="mt-3 text-lg text-[var(--text-secondary)]">
            Turn live comments into calm, readable catch-up scripts.
          </p>
        </div>

        <div className="grid gap-3">
          <Button disabled={busy} onClick={() => start("demo")}>
            Start Demo
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => start("manual")}>
            Start Manual Session
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => start("tiktok_experimental")}
          >
            Connect TikTok LIVE
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => start("import")}>
            Import Comments
          </Button>
        </div>

        {error && (
          <p className="text-[var(--danger)]" role="alert">
            {error}
          </p>
        )}

        <footer className="text-sm text-[var(--text-muted)] space-y-1">
          <p>Your comment data is stored locally on this computer.</p>
          <p>TikTok Capture is experimental. Manual Mode always works.</p>
        </footer>

        <nav className="flex gap-4 justify-center text-sm">
          <button
            type="button"
            className="text-[var(--accent)] hover:underline"
            onClick={() => router.push("/history")}
          >
            Session History
          </button>
          <button
            type="button"
            className="text-[var(--accent)] hover:underline"
            onClick={() => router.push("/settings")}
          >
            Settings
          </button>
          <button
            type="button"
            className="text-[var(--accent)] hover:underline"
            onClick={() => router.push("/recovery")}
          >
            Recovery
          </button>
        </nav>
      </div>
    </main>
  );
}
