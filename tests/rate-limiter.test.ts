import { describe, it, expect } from "vitest";
import { RateLimiter } from "../src/rate-limiter";
import { GatewayConfig } from "../src/types";

const config: GatewayConfig = {
  port: 3000,
  host: "0.0.0.0",
  providers: [
    { name: "a", apiKey: "k", baseUrl: "http://a", priority: 1, models: [], maxConcurrent: 10, rateLimitRpm: 100, timeout: 5000, retryOn: [], maxRetries: 3 },
  ],
  redis: { enabled: false },
  routing: { strategy: "priority", fallbackEnabled: true, healthCheckInterval: 30000 },
  logging: { level: "info", pretty: false },
};

describe("RateLimiter", () => {
  it("should allow requests within limit", () => {
    const limiter = new RateLimiter(config);
    expect(limiter.isAllowed("test", 5)).toBe(true);
    expect(limiter.isAllowed("test", 5)).toBe(true);
    expect(limiter.getRemaining("test", 5)).toBe(3);
  });

  it("should reject requests over limit", () => {
    const limiter = new RateLimiter(config);
    for (let i = 0; i < 5; i++) limiter.isAllowed("test", 5);
    expect(limiter.isAllowed("test", 5)).toBe(false);
    expect(limiter.getRemaining("test", 5)).toBe(0);
  });

  it("should track keys independently", () => {
    const limiter = new RateLimiter(config);
    for (let i = 0; i < 3; i++) limiter.isAllowed("a", 3);
    expect(limiter.isAllowed("a", 3)).toBe(false);
    expect(limiter.isAllowed("b", 3)).toBe(true);
  });
});
