# Changelog

All notable changes to this project will be documented in this file.

## [1.4.2] - 2026-05-15

### Fixed
- Circuit breaker state not resetting after provider recovery
- Memory leak in health checker interval cleanup
- Race condition in concurrent request counting

### Changed
- Improved error messages for provider timeout scenarios
- Updated dependencies (express 4.18.2, zod 3.22.4)

## [1.4.1] - 2026-04-28

### Fixed
- Anthropic streaming not properly handling content_block_delta events
- Token estimation off-by-one for short messages

## [1.4.0] - 2026-04-10

### Added
- Latency-based routing strategy
- Prometheus metrics endpoint (/metrics)
- Token usage tracking per provider and model
- CORS middleware with configurable origins

### Changed
- Health check now reports circuit breaker state
- Rate limiter uses sliding window counter instead of fixed window

## [1.3.0] - 2026-03-20

### Added
- Stream support for OpenAI-compatible providers
- Stream support for Anthropic providers
- CLI tool for configuration validation
- Model listing endpoint (/v1/models)

### Fixed
- Retry logic not respecting retryOn configuration
- Provider priority sorting after dynamic add/remove

## [1.2.0] - 2026-02-15

### Added
- Circuit breaker pattern for provider health management
- Configurable retry policies per provider
- Redis-backed rate limiting (optional)
- Environment variable overrides for configuration

### Changed
- Provider health check interval now configurable
- Improved logging with structured pino output

## [1.1.0] - 2026-01-20

### Added
- Anthropic provider support
- Round-robin routing strategy
- Cost-based routing strategy (experimental)
- Health check endpoint (/health)

### Fixed
- Rate limiter not cleaning up expired entries

## [1.0.0] - 2025-12-01

### Added
- Initial release
- OpenAI-compatible API gateway
- Priority-based routing
- Per-provider rate limiting
- Failover between providers
- Express.js server with middleware support
- TypeScript type definitions
- Configuration via JSON file or environment variables
