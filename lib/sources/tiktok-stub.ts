import type { ConnectorState } from "@/lib/types";

export function normalizeTikTokHandle(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(
    /tiktok\.com\/@([a-zA-Z0-9_.]+)(?:\/live)?/i
  );
  if (urlMatch) return urlMatch[1].toLowerCase();

  const atMatch = trimmed.match(/^@?([a-zA-Z0-9_.]+)$/);
  if (atMatch) return atMatch[1].toLowerCase();

  return null;
}

export type TikTokStubResult = {
  state: ConnectorState;
  message: string;
};

/** Experimental stub — simulates connection failure in v1 alpha. */
export async function connectTikTokStub(handle: string): Promise<TikTokStubResult> {
  void handle;
  await new Promise((r) => setTimeout(r, 800));
  return {
    state: "failed",
    message:
      "TikTok capture is unavailable. Manual Mode is still active.",
  };
}
