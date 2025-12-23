import type { RateLimitPolicy } from './RateLimitPolicy.js';

/**
 * Opinionated default rate limit policy.
 */
const DEFAULT_POLICY: RateLimitPolicy = {
  max: 5,
  windowMs: 10_000, // 10 seconds
  scope: 'user',
};

/**
 * Rate limit policy helpers.
 * Provides a fluent API for defining rate limit policies.
 */
export const RateLimits = {
  /**
   * Create a per-user rate limit policy.
   */
  perUser(max: number, windowMs: number): RateLimitPolicy {
    return { max, windowMs, scope: 'user' };
  },

  /**
   * Create a per-guild rate limit policy.
   */
  perGuild(max: number, windowMs: number): RateLimitPolicy {
    return { max, windowMs, scope: 'guild' };
  },

  /**
   * Create a global rate limit policy.
   */
  global(max: number, windowMs: number): RateLimitPolicy {
    return { max, windowMs, scope: 'global' };
  },

  /**
   * Get the default rate limit policy.
   */
  default(): RateLimitPolicy {
    return { ...DEFAULT_POLICY };
  },
};
