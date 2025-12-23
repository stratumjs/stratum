/**
 * Rate limiting policy.
 * Defines how many requests are allowed within a time window.
 */
export interface RateLimitPolicy {
  /**
   * Maximum number of requests allowed
   */
  max: number;

  /**
   * Time window in milliseconds
   */
  windowMs: number;

  /**
   * Scope of the rate limit
   * - 'user': Per-user rate limit
   * - 'guild': Per-guild rate limit
   * - 'global': Global rate limit across all users
   */
  scope: 'user' | 'guild' | 'global';
}
