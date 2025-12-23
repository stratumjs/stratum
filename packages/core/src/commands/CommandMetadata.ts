import type { PermissionRequirement } from '../security/Permissions.js';
import type { RateLimitPolicy } from '../rate-limit/RateLimitPolicy.js';

/**
 * Command metadata for permissions and rate limiting.
 */
export interface CommandMetadata {
  /**
   * Permission requirements for this command.
   * If omitted, command is allowed for all users.
   */
  permissions?: PermissionRequirement;

  /**
   * Rate limiting policy for this command.
   * If omitted, default rate limit policy is applied.
   */
  rateLimit?: RateLimitPolicy;
}
