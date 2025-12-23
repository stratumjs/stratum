import type { RateLimitPolicy } from './RateLimitPolicy.js';

/**
 * Rate limiter service interface.
 * Checks if a request should be allowed based on a rate limit policy.
 */
export interface RateLimiter {
  /**
   * Attempt to consume a rate limit slot.
   * 
   * @param key - Unique key for the rate limit (e.g., user ID, guild ID)
   * @param policy - Rate limit policy to apply
   * @returns Result indicating if the request is allowed and optional retry time
   */
  tryConsume(key: string, policy: RateLimitPolicy): { allowed: boolean; retryAfterMs?: number };
}
