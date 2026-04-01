import { describe, it, expect, beforeEach } from "vitest";
import { Router } from "../src/router";
import { BaseProvider } from "../src/providers/base";
import { ChatCompletionRequest, ChatCompletionResponse, GatewayConfig, ProviderConfig } from "../src/types";

class MockProvider extends BaseProvider {
  private shouldFail: boolean;
  private latency: number;

  constructor(config: ProviderConfig, shouldFail = false, latency = 100) {
    super(config);
    this.shouldFail = shouldFail;
    this.latency = latency;
  }

  async chat(_request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    if (this.shouldFail) throw new Error("Mock failure");
    return {
      id: "mock-1",
      object: "chat.completion",
      created: Date.now(),
      model: "test",
      choices: [{ index: 0, message: { role: "assistant", content: "ok" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      provider: this.name,
      latency_ms: this.latency,
    };
  }

  async *chatStream(_request: ChatCompletionRequest): AsyncGenerator<string> {
    yield '{"content":"ok"}';
  }

  async healthCheck(): Promise<boolean> {
    return !this.shouldFail;
  }
}

const baseConfig: GatewayConfig = {
  port: 3000,
  host: "0.0.0.0",
  providers: [],
  redis: { enabled: false },
  routing: { strategy: "priority", fallbackEnabled: true, healthCheckInterval: 30000 },
  logging: { level: "info", pretty: false },
};

function makeProvider(name: string, priority: number, models: string[] = []): MockProvider {
  return new MockProvider({
    name,
    apiKey: "test",
    baseUrl: "http://localhost",
    priority,
    models,
    maxConcurrent: 10,
    rateLimitRpm: 60,
    timeout: 5000,
    retryOn: [429],
    maxRetries: 3,
  });
}

describe("Router", () => {
  it("should select highest priority provider", () => {
    const p1 = makeProvider("low", 10);
    const p2 = makeProvider("high", 1);
    const router = new Router([p1, p2], baseConfig);

    const selected = router.select({ model: "gpt-4", messages: [] });
    expect(selected?.name).toBe("high");
  });

  it("should filter by model support", () => {
    const p1 = makeProvider("openai", 1, ["gpt-4"]);
    const p2 = makeProvider("anthropic", 2, ["claude-3"]);
    const router = new Router([p1, p2], baseConfig);

    const selected = router.select({ model: "claude-3-opus", messages: [] });
    expect(selected?.name).toBe("anthropic");
  });

  it("should return null when no provider available", () => {
    const p1 = makeProvider("fail", 1, ["gpt-4"], );
    const router = new Router([p1], baseConfig);

    // Simulate circuit breaker
    for (let i = 0; i < 6; i++) {
      try { (p1 as any).onError(new Error("test")); } catch {}
    }

    const selected = router.select({ model: "gpt-4", messages: [] });
    expect(selected).toBeNull();
  });

  it("should round-robin when strategy is round-robin", () => {
    const config = { ...baseConfig, routing: { ...baseConfig.routing, strategy: "round-robin" as const } };
    const p1 = makeProvider("a", 1);
    const p2 = makeProvider("b", 1);
    const router = new Router([p1, p2], config);

    const results = Array.from({ length: 4 }, () => router.select({ model: "test", messages: [] })?.name);
    expect(results).toEqual(["a", "b", "a", "b"]);
  });

  it("should return fallback chain", () => {
    const p1 = makeProvider("a", 1, ["gpt-4"]);
    const p2 = makeProvider("b", 2, ["gpt-4"]);
    const p3 = makeProvider("c", 3, ["claude-3"]);
    const router = new Router([p1, p2, p3], baseConfig);

    const chain = router.getFallbackChain({ model: "gpt-4", messages: [] });
    expect(chain.map(p => p.name)).toEqual(["a", "b"]);
  });
});
