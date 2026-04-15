# API Reference

All endpoints are OpenAI-compatible.

## POST /v1/chat/completions

Create a chat completion. Supports both regular and streaming responses.

### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| model | string | Yes | Model identifier |
| messages | array | Yes | Array of message objects |
| temperature | number | No | Sampling temperature (0-2) |
| max_tokens | number | No | Maximum tokens to generate |
| stream | boolean | No | Enable streaming |
| tools | array | No | Available tools |
| stop | string/array | No | Stop sequences |

### Response

Standard OpenAI chat completion response with additional `provider` field.

## GET /v1/models

List available models across all healthy providers.

## GET /health

Returns provider health status and circuit breaker states.

## GET /metrics

Prometheus-compatible metrics endpoint.

### Available Metrics

- `llm_gateway_requests_total` — Request count by provider/model/status
- `llm_gateway_request_duration_ms` — Request duration histogram
- `llm_gateway_active_requests` — Current active requests
- `llm_gateway_provider_healthy` — Provider health gauge
- `llm_gateway_tokens_total` — Token usage by provider/model/type
