import type { Middleware } from '../middleware/Middleware.js';
import type { ExecutionContext } from '../runtime/ExecutionContext.js';
import type { DispatchResult } from '../runtime/DispatchResult.js';
import type { RateLimiter } from './RateLimiter.js';
import type { RateLimitPolicy } from './RateLimitPolicy.js';
import { RateLimits } from './RateLimits.js';

/**
 * Middleware that enforces rate limiting.
 * Checks command metadata and blocks execution if rate limit is exceeded.
 */
export class RateLimitMiddleware implements Middleware {
  /**
   * Rate limiter service
   */
  private readonly limiter: RateLimiter;

  constructor(limiter: RateLimiter) {
    this.limiter = limiter;
  }

  async handle(ctx: ExecutionContext, next: () => Promise<DispatchResult>): Promise<DispatchResult> {
    // Get rate limit policy from command metadata or use default
    const policy: RateLimitPolicy = ctx.command.metadata?.rateLimit ?? RateLimits.default();

    // Generate rate limit key based on scope
    const key = this.generateKey(policy.scope, ctx.ctx, ctx.command.name);

    // Check rate limit
    const result = this.limiter.tryConsume(key, policy);

    if (!result.allowed) {
      const retryAfterSeconds = result.retryAfterMs ? Math.ceil(result.retryAfterMs / 1000) : 1;
      await ctx.ctx.reply(`You are being rate limited. Try again in ${retryAfterSeconds}s.`, { ephemeral: true });
      // Return rate limit denial (event will be emitted by dispatcher)
      return { ok: false, kind: 'rate_limited', retryAfterMs: result.retryAfterMs ?? 0 };
    }

    // Rate limit check passed, continue
    return next();
  }

  /**
   * Generate a rate limit key based on scope.
   */
  private generateKey(scope: RateLimitPolicy['scope'], ctx: { userId: string; guildId?: string }, commandName: string): string {
    switch (scope) {
      case 'user':
        return `user:${ctx.userId}:cmd:${commandName}`;

      case 'guild':
        return `guild:${ctx.guildId ?? 'dm'}:cmd:${commandName}`;

      case 'global':
        return `global:cmd:${commandName}`;

      default:
        return `global:cmd:${commandName}`;
    }
  }
}
