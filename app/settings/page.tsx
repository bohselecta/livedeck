"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { lcd } from "@/lib/client/api";
import type { AppSettings } from "@/lib/types";

function SettingsContent() {
  const router = useRouter();
  const params = useSearchParams();
  const sessionId = params.get("session");
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [paths, setPaths] = useState<{ dataRoot: string } | null>(null);

  useEffect(() => {
    void lcd().settings.get().then(setSettings);
    void lcd().app.getPaths().then(setPaths);
  }, []);

  async function update(partial: Partial<AppSettings>) {
    const next = await lcd().settings.update(partial);
    setSettings(next);
  }

  if (!settings) {
    return <main className="p-8">Loading settings…</main>;
  }

  return (
    <main className="max-w-xl mx-auto p-8 space-y-8">
      <h1 className="text-3xl font-bold">Settings</h1>

      <section className="panel p-4 space-y-4">
        <h2 className="font-semibold">Display</h2>
        <label className="flex items-center gap-3 min-h-[44px]">
          <input
            type="checkbox"
            checked={settings.highContrast}
            onChange={(e) => void update({ highContrast: e.target.checked })}
          />
          High contrast
        </label>
        <label className="flex items-center gap-3 min-h-[44px]">
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(e) => void update({ reducedMotion: e.target.checked })}
          />
          Reduced motion
        </label>
        <label className="block">
          Density
          <select
            className="mt-2 w-full p-3 rounded bg-[var(--bg-app)] border border-[var(--border-subtle)]"
            value={settings.displayDensity}
            onChange={(e) =>
              void update({
                displayDensity: e.target.value as AppSettings["displayDensity"],
              })
            }
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </label>
        <label className="block">
          Script mode
          <select
            className="mt-2 w-full p-3 rounded bg-[var(--bg-app)] border border-[var(--border-subtle)]"
            value={settings.scriptMode}
            onChange={(e) =>
              void update({
                scriptMode: e.target.value as AppSettings["scriptMode"],
              })
            }
          >
            <option value="exact">Exact (1)</option>
            <option value="condensed">Condensed (2)</option>
            <option value="host_rewrite">Host rewrite (3)</option>
          </select>
        </label>
      </section>

      <section className="panel p-4 space-y-3">
        <h2 className="font-semibold">Data</h2>
        {paths && (
          <p className="text-sm font-mono break-all text-[var(--text-secondary)]">
            {paths.dataRoot}
          </p>
        )}
        <Button variant="secondary" onClick={() => void lcd().app.openDataFolder()}>
          Open data folder
        </Button>
      </section>

      <section className="panel p-4 space-y-3">
        <h2 className="font-semibold">TikTok Capture</h2>
        <label className="flex items-center gap-3 min-h-[44px]">
          <input
            type="checkbox"
            checked={settings.tiktokCaptureEnabled}
            onChange={(e) =>
              void update({ tiktokCaptureEnabled: e.target.checked })
            }
          />
          Enable experimental TikTok Capture
        </label>
      </section>

      <div className="flex gap-3">
        <Button
          variant="secondary"
          onClick={() =>
            router.push(sessionId ? `/desk?session=${sessionId}` : "/welcome")
          }
        >
          Back
        </Button>
      </div>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<main className="p-8">Loading…</main>}>
      <SettingsContent />
    </Suspense>
  );
}
