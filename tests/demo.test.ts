import { describe, it, expect } from "vitest";
import path from "path";
import { loadDemoComments, findDemoSeedPath } from "@/lib/sources/demo";

describe("demo mode", () => {
  it("loads seed csv", () => {
    const seedPath = findDemoSeedPath();
    const comments = loadDemoComments(seedPath);
    expect(comments.length).toBeGreaterThanOrEqual(5);
    expect(comments[0].source).toBe("demo");
  });

  it("seed file exists in repo", () => {
    expect(findDemoSeedPath()).toContain("demo-comments.csv");
    expect(path.join(process.cwd(), "seed", "demo-comments.csv")).toContain(
      "demo-comments.csv"
    );
  });
});
