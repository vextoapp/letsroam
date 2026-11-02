import { describe, expect, it } from "vitest";
import { needsOwnKey, normaliseCode, overRemixLimit } from "./limits";

describe("one free AI plan per person", () => {
  it("first plan is free", () => expect(needsOwnKey(0)).toBe(false));
  it("second plan needs their own key", () => expect(needsOwnKey(1)).toBe(true));
});

describe("free remixes per trip per day", () => {
  it("allows the 10th remix", () => expect(overRemixLimit(9)).toBe(false));
  it("blocks the 11th remix", () => expect(overRemixLimit(10)).toBe(true));
});

describe("trip code input", () => {
  it("uppercases and strips spaces and dashes", () => expect(normaliseCode(" ab-c 23x ")).toBe("ABC23X"));
  it("caps at 6 characters", () => expect(normaliseCode("ABCDEFGH")).toBe("ABCDEF"));
});

import { parseUserKey } from "./ai-key";
describe("own AI key providers", () => {
  it("accepts DeepSeek", () => expect(parseUserKey({ provider: "deepseek", key: "sk-12345678" })?.provider).toBe("deepseek"));
  it("accepts Groq", () => expect(parseUserKey({ provider: "groq", key: "gsk_12345678" })?.provider).toBe("groq"));
  it("rejects unknown providers", () => expect(parseUserKey({ provider: "perplexity", key: "pplx-12345678" })).toBeUndefined());
});
