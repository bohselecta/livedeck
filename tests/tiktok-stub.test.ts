import { describe, it, expect } from "vitest";
import {
  normalizeTikTokHandle,
  connectTikTokStub,
} from "@/lib/sources/tiktok-stub";

describe("tiktok stub", () => {
  it("normalizes handles", () => {
    expect(normalizeTikTokHandle("@User")).toBe("user");
    expect(
      normalizeTikTokHandle("https://www.tiktok.com/@creator/live")
    ).toBe("creator");
  });

  it("fails gracefully without crashing", async () => {
    const result = await connectTikTokStub("creator");
    expect(result.state).toBe("failed");
    expect(result.message).toContain("Manual Mode");
  });
});
