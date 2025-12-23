import type { RateLimiter } from './RateLimiter.js';
import type { RateLimitPolicy } from './RateLimitPolicy.js';

/**
 * Fixed window counter for rate limiting.
 */
interface Window {
  count: number;
  resetAt: number;
}

/**
 * In-memory rate limiter implementation.
 * Uses fixed window algorithm for simplicity and determinism.
 * 
 * Memory cleanup: Best-effort pruning of old windows.
 */
export class InMemoryRateLimiter implements RateLimiter {
  /**
   * Active rate limit windows
   * Key: rate limit key, Value: window state
   */
  private readonly windows = new Map<string, Window>();

  /**
   * Cleanup interval (runs every 5 minutes)
   */
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Start cleanup interval
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000); // 5 minutes
  }

  /**
   * Attempt to consume a rate limit slot.
   */
  tryConsume(key: string, policy: RateLimitPolicy): { allowed: boolean; retryAfterMs?: number } {
    const now = Date.now();
    const window = this.windows.get(key);

    if (!window || now >= window.resetAt) {
      // Create new window or reset expired window
      this.windows.set(key, {
        count: 1,
        resetAt: now + policy.windowMs,
      });
      return { allowed: true };
    }

    // Window exists and is active
    if (window.count >= policy.max) {
      // Rate limit exceeded
      const retryAfterMs = window.resetAt - now;
      return { allowed: false, retryAfterMs };
    }

    // Increment counter
    window.count++;
    return { allowed: true };
  }

  /**
   * Clean up expired windows.
   * Best-effort memory management.
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, window] of this.windows.entries()) {
      if (now >= window.resetAt) {
        this.windows.delete(key);
      }
    }
  }

  /**
   * Destroy the rate limiter and stop cleanup interval.
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.windows.clear();
  }
}
