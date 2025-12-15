import { Router } from "./router";
import { providerHealth } from "./metrics";
import { getLogger } from "./logger";

export class HealthChecker {
  private router: Router;
  private interval: NodeJS.Timeout | null = null;

  constructor(router: Router) {
    this.router = router;
  }

  start(intervalMs: number = 30_000): void {
    this.interval = setInterval(() => this.check(), intervalMs);
    getLogger().info({ interval: intervalMs }, "Health checker started");
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  async check(): Promise<void> {
    const report = this.router.getHealthReport();
    for (const h of report) {
      providerHealth.set({ provider: h.name }, h.healthy ? 1 : 0);
      if (!h.healthy) {
        getLogger().warn({
          provider: h.name,
          circuitBreaker: h.circuitBreaker,
          consecutiveFailures: h.consecutiveFailures,
          errorRate: h.errorRate,
        }, "Provider unhealthy");
      }
    }
  }
}
