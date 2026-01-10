import { BaseProvider } from "./base";
import { ChatCompletionRequest, ChatCompletionResponse, ProviderConfig } from "../types";

export class AnthropicProvider extends BaseProvider {
  constructor(config: ProviderConfig) {
    super(config);
  }

  private transformMessages(messages: ChatCompletionRequest["messages"]): {
    system?: string;
    messages: unknown[];
  } {
    let system: string | undefined;
    const transformed: unknown[] = [];

    for (const msg of messages) {
      if (msg.role === "system") {
        system = msg.content;
      } else {
        transformed.push({
          role: msg.role === "tool" ? "user" : msg.role,
          content: msg.content,
        });
      }
    }

    return { system, messages: transformed };
  }

  async chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    const start = Date.now();
    this.activeRequests++;

    try {
      const { system, messages } = this.transformMessages(request.messages);
      const body: any = {
        model: request.model.replace("claude-", ""),
        max_tokens: request.max_tokens ?? 4096,
        messages,
      };
      if (system) body.system = system;
      if (request.temperature) body.temperature = request.temperature;
      if (request.top_p) body.top_p = request.top_p;
      if (request.stop) body.stop_sequences = Array.isArray(request.stop) ? request.stop : [request.stop];

      const response = await fetch(`${this.config.baseUrl}/v1/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.config.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.config.timeout),
      });

      if (!response.ok) {
        const errBody = await response.text();
        const error = new Error(`Anthropic ${response.status}: ${errBody}`);
        if (this.config.retryOn.includes(response.status)) (error as any).retryable = true;
        throw error;
      }

      const data = await response.json() as any;
      const latencyMs = Date.now() - start;
      this.onSuccess(latencyMs);

      return {
        id: data.id,
        object: "chat.completion",
        created: Math.floor(Date.now() / 1000),
        model: data.model,
        choices: [{
          index: 0,
          message: { role: "assistant", content: data.content[0]?.text ?? "" },
          finish_reason: data.stop_reason ?? "stop",
        }],
        usage: {
          prompt_tokens: data.usage?.input_tokens ?? 0,
          completion_tokens: data.usage?.output_tokens ?? 0,
          total_tokens: (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0),
        },
        provider: this.name,
        latency_ms: latencyMs,
      };
    } catch (error) {
      this.onError(error as Error);
      throw error;
    }
  }

  async *chatStream(request: ChatCompletionRequest): AsyncGenerator<string> {
    const { system, messages } = this.transformMessages(request.messages);
    const body: any = {
      model: request.model.replace("claude-", ""),
      max_tokens: request.max_tokens ?? 4096,
      messages,
      stream: true,
    };
    if (system) body.system = system;

    const response = await fetch(`${this.config.baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) throw new Error(`Anthropic stream ${response.status}`);

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No response body");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "content_block_delta") {
              yield JSON.stringify({ content: data.delta?.text ?? "" });
            }
          } catch {}
        }
      }
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/v1/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.config.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({ model: "claude-3-haiku-20240307", max_tokens: 1, messages: [{ role: "user", content: "ping" }] }),
        signal: AbortSignal.timeout(10_000),
      });
      this.lastHealthCheck = Date.now();
      return response.ok || response.status === 400;
    } catch {
      this.lastHealthCheck = Date.now();
      return false;
    }
  }
}
