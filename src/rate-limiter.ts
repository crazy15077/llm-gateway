import { GatewayConfig } from "./types";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export class RateLimiter {
  private limits = new Map<string, RateLimitEntry>();
  private globalRpm: number;

  constructor(config: GatewayConfig) {
    this.globalRpm = config.providers.reduce((sum, p) => sum + p.rateLimitRpm, 0);
  }

  /**
   * Check if a request is allowed for the given key.
   * Uses sliding window counter algorithm.
   */
  isAllowed(key: string, rpm: number): boolean {
    const now = Date.now();
    const entry = this.limits.get(key);

    if (!entry || now > entry.resetAt) {
      this.limits.set(key, { count: 1, resetAt: now + 60_000 });
      return true;
    }

    if (entry.count >= rpm) {
      return false;
    }

    entry.count++;
    return true;
  }

  /**
   * Get remaining requests for a key.
   */
  getRemaining(key: string, rpm: number): number {
    const entry = this.limits.get(key);
    if (!entry || Date.now() > entry.resetAt) return rpm;
    return Math.max(0, rpm - entry.count);
  }

  /**
   * Check global rate limit.
   */
  isGlobalAllowed(): boolean {
    return this.isAllowed("__global__", this.globalRpm);
  }

  /**
   * Cleanup expired entries.
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.limits) {
      if (now > entry.resetAt) {
        this.limits.delete(key);
      }
    }
  }
}
