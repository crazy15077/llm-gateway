import { Registry, Counter, Histogram, Gauge, collectDefaultMetrics } from "prom-client";

export const register = new Registry();

collectDefaultMetrics({ register });

export const requestTotal = new Counter({
  name: "llm_gateway_requests_total",
  help: "Total number of requests",
  labelNames: ["provider", "model", "status"],
  registers: [register],
});

export const requestDuration = new Histogram({
  name: "llm_gateway_request_duration_ms",
  help: "Request duration in milliseconds",
  labelNames: ["provider", "model"],
  buckets: [100, 250, 500, 1000, 2500, 5000, 10000, 30000],
  registers: [register],
});

export const activeRequests = new Gauge({
  name: "llm_gateway_active_requests",
  help: "Number of active requests",
  labelNames: ["provider"],
  registers: [register],
});

export const providerHealth = new Gauge({
  name: "llm_gateway_provider_healthy",
  help: "Provider health status (1=healthy, 0=unhealthy)",
  labelNames: ["provider"],
  registers: [register],
});

export const tokensTotal = new Counter({
  name: "llm_gateway_tokens_total",
  help: "Total tokens processed",
  labelNames: ["provider", "model", "type"],
  registers: [register],
});
