import { describe, it, expect } from "vitest";
import { estimateTokens, estimateMessagesTokens, fitsContextWindow } from "../src/utils/tokenizer";

describe("Tokenizer", () => {
  it("should estimate tokens roughly", () => {
    expect(estimateTokens("hello world")).toBe(3); // 11 chars / 4 = 2.75 -> 3
    expect(estimateTokens("a".repeat(100))).toBe(25);
  });

  it("should estimate message tokens", () => {
    const messages = [
      { role: "system", content: "You are a helpful assistant." },
      { role: "user", content: "Hello!" },
    ];
    const tokens = estimateMessagesTokens(messages);
    expect(tokens).toBeGreaterThan(0);
    expect(tokens).toBeLessThan(20);
  });

  it("should check context window fit", () => {
    const messages = [{ role: "user", content: "Hi" }];
    expect(fitsContextWindow(messages, 1000, 4096)).toBe(true);
    expect(fitsContextWindow(messages, 5000, 4096)).toBe(false);
  });
});
