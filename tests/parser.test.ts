import { describe, it, expect } from "vitest";
import { parseManualLine, parseManualText } from "@/lib/parser/manual";

describe("manual parser", () => {
  it("parses @user: text", () => {
    const r = parseManualLine("@maya: what camera is that?");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.uniqueId).toBe("maya");
      expect(r.text).toBe("what camera is that?");
    }
  });

  it("parses user: text without @", () => {
    const r = parseManualLine("maya: what camera is that?");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.uniqueId).toBe("maya");
  });

  it("parses user - text", () => {
    const r = parseManualLine("maya - what camera is that?");
    expect(r.ok).toBe(true);
  });

  it("parses tab separated", () => {
    const r = parseManualLine("maya\twhat camera is that?");
    expect(r.ok).toBe(true);
  });

  it("parses timestamp prefix", () => {
    const r = parseManualLine("[12:41] @maya: what camera is that?");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.uniqueId).toBe("maya");
  });

  it("fails empty lines", () => {
    const r = parseManualLine("   ");
    expect(r.ok).toBe(false);
  });

  it("collects failed lines in parseManualText", () => {
    const { parsed, failed } = parseManualText(
      "maya: hello\nnot valid!!!\n"
    );
    expect(parsed.length).toBe(1);
    expect(failed.length).toBe(1);
  });
});
