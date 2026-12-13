import { describe, expect, it } from "vitest";
import { MAX_TREE_NODES, parseIntegerSequence, parseSafeInteger } from "./inputValidation";

describe("bounded tree input", () => {
  it("accepts signed safe integers and normalizes separators", () => {
    expect(parseSafeInteger(" -42 ")).toBe(-42);
    expect(parseIntegerSequence("0, 4; -8\n12")).toEqual([0, 4, -8, 12]);
  });
  it("rejects malformed, unsafe, and oversized values", () => {
    expect(() => parseSafeInteger("1.5")).toThrow(/whole number/);
    expect(() => parseSafeInteger("9007199254740992")).toThrow(/safely supported/);
    expect(() => parseSafeInteger("1".repeat(21))).toThrow(/digits only/);
  });
  it("rejects empty input, oversized sequences, and excessive text", () => {
    expect(() => parseIntegerSequence("  ")).toThrow(/at least one/);
    expect(() => parseIntegerSequence(Array.from({ length: MAX_TREE_NODES + 1 }, (_, i) => i).join(","))).toThrow(/at most/);
    expect(() => parseIntegerSequence("1".repeat(8193))).toThrow(/too long/);
  });
});
