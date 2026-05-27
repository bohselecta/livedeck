"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { lcd } from "@/lib/client/api";

export default function RecoveryPage() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [includeData, setIncludeData] = useState(false);

  async function exportDiagnostics() {
    const result = await lcd().app.exportDiagnostics({
      includeSessionData: includeData,
    });
    setMessage(`Diagnostics saved to ${result.path}`);
  }

  return (
    <main className="max-w-xl mx-auto p-8 space-y-8">
      <h1 className="text-3xl font-bold">Recovery & Diagnostics</h1>
      <p className="text-[var(--text-secondary)]">
        Export diagnostics for support. Comments are not included unless you opt in.
        The app never silently deletes your comments.
      </p>

      <section className="panel p-4 space-y-4">
        <Button onClick={() => void lcd().app.openDataFolder()}>
          Open data folder
        </Button>
        <label className="flex items-center gap-3 min-h-[44px]">
          <input
            type="checkbox"
            checked={includeData}
            onChange={(e) => setIncludeData(e.target.checked)}
          />
          Include full session data in diagnostics export
        </label>
        <Button variant="secondary" onClick={() => void exportDiagnostics()}>
          Export diagnostics
        </Button>
        {message && <p className="text-sm text-[var(--success)]">{message}</p>}
      </section>

      <section className="panel p-4">
        <h2 className="font-semibold mb-2">Reset</h2>
        <p className="text-sm text-[var(--text-muted)] mb-3">
          Reset settings only — your comment sessions are preserved.
        </p>
        <Button
          variant="secondary"
          onClick={async () => {
            await lcd().settings.update({
              displayDensity: "comfortable",
              highContrast: false,
              reducedMotion: false,
              scriptMode: "exact",
              tiktokCaptureEnabled: false,
            });
            setMessage("Settings reset to defaults.");
          }}
        >
          Reset settings only
        </Button>
      </section>

      <Button variant="secondary" onClick={() => router.push("/welcome")}>
        Back to welcome
      </Button>
    </main>
  );
}
