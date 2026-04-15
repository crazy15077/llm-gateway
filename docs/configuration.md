# Configuration

## Config File

Create `llm-gateway.json` in your working directory:

```json
{
  "port": 3000,
  "host": "0.0.0.0",
  "providers": [
    {
      "name": "openai",
      "apiKey": "sk-...",
      "baseUrl": "https://api.openai.com",
      "priority": 1,
      "maxConcurrent": 10,
      "rateLimitRpm": 60,
      "models": ["gpt-4", "gpt-4-turbo", "gpt-3.5-turbo"],
      "timeout": 30000,
      "retryOn": [429, 502, 503],
      "maxRetries": 3
    },
    {
      "name": "anthropic",
      "apiKey": "sk-ant-...",
      "baseUrl": "https://api.anthropic.com",
      "priority": 2,
      "maxConcurrent": 5,
      "rateLimitRpm": 30,
      "models": ["claude-3-opus", "claude-3-sonnet", "claude-3-haiku"],
      "timeout": 60000
    }
  ],
  "routing": {
    "strategy": "priority",
    "fallbackEnabled": true,
    "healthCheckInterval": 30000
  },
  "logging": {
    "level": "info",
    "pretty": false
  }
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `LLM_GATEWAY_CONFIG` | Path to config file | `./llm-gateway.json` |
| `LLM_GATEWAY_PORT` | Server port | `3000` |
| `LLM_GATEWAY_HOST` | Bind address | `0.0.0.0` |
| `LLM_GATEWAY_LOG_LEVEL` | Log level | `info` |

## Routing Strategies

- **priority** (default): Uses provider with lowest priority number first
- **round-robin**: Distributes requests evenly across all providers
- **latency**: Routes to provider with lowest average latency
- **cost**: Routes to cheapest provider (requires cost config)

## Circuit Breaker

Each provider has a circuit breaker that:
- Opens after 5 consecutive failures
- Stays open for 60 seconds
- Transitions to half-open for a single test request
- Closes again on success
