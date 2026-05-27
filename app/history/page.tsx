"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { lcd } from "@/lib/client/api";
import type { Session } from "@/lib/types";

export default function HistoryPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    void lcd().sessions.list().then(setSessions);
  }, []);

  return (
    <main className="max-w-2xl mx-auto p-8 space-y-6">
      <h1 className="text-3xl font-bold">Session History</h1>
      <ul className="space-y-3">
        {sessions.map((s) => (
          <li key={s.id} className="panel p-4 flex justify-between items-center">
            <div>
              <p className="font-medium">{s.title ?? s.id.slice(0, 8)}</p>
              <p className="text-sm text-[var(--text-muted)]">
                {s.sourceMode} · {new Date(s.startedAt).toLocaleString()}
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => router.push(`/desk?session=${s.id}`)}
            >
              Open
            </Button>
          </li>
        ))}
        {sessions.length === 0 && (
          <li className="text-[var(--text-muted)]">No sessions yet</li>
        )}
      </ul>
      <Button variant="secondary" onClick={() => router.push("/welcome")}>
        Back
      </Button>
    </main>
  );
}
