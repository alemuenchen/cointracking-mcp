import { describe, it, expect } from "vitest";
import { formatJson, textResult } from "../src/utils/formatting.js";

describe("formatJson", () => {
  it("pretty-prints objects with 2-space indentation", () => {
    expect(formatJson({ a: 1 })).toBe('{\n  "a": 1\n}');
  });

  it("serializes arrays", () => {
    expect(formatJson([1, 2])).toBe("[\n  1,\n  2\n]");
  });
});

describe("textResult", () => {
  it("wraps text in the MCP content shape, isError false by default", () => {
    expect(textResult("hello")).toEqual({
      content: [{ type: "text", text: "hello" }],
      isError: false,
    });
  });

  it("marks isError when requested", () => {
    expect(textResult("boom", true).isError).toBe(true);
  });
});
