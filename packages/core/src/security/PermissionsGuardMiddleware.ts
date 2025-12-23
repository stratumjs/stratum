import type { Middleware } from '../middleware/Middleware.js';
import type { ExecutionContext } from '../runtime/ExecutionContext.js';
import type { DispatchResult } from '../runtime/DispatchResult.js';
import type { PermissionRequirement } from './Permissions.js';

/**
 * Middleware that enforces permission requirements.
 * Checks command metadata and blocks execution if requirements are not met.
 */
export class PermissionsGuardMiddleware implements Middleware {
  async handle(ctx: ExecutionContext, next: () => Promise<DispatchResult>): Promise<DispatchResult> {
    const requirement = ctx.command.metadata?.permissions;

    // If no permission requirement, allow execution
    if (!requirement) {
      return next();
    }

    // Check permission requirement
    const allowed = this.checkPermission(requirement, ctx.ctx);

    if (!allowed) {
      // Reply to user
      await ctx.ctx.reply('You do not have permission to use this command.', { ephemeral: true });
      // Return denial result (event will be emitted by dispatcher)
      return { ok: false, kind: 'denied', reason: 'permissions' };
    }

    // Permission check passed, continue
    return next();
  }

  /**
   * Check if the context satisfies the permission requirement.
   */
  private checkPermission(requirement: PermissionRequirement, ctx: { userId: string; roles?: string[]; isOwner?: boolean }): boolean {
    switch (requirement.type) {
      case 'allowAll':
        return true;

      case 'ownerOnly':
        return ctx.isOwner === true;

      case 'anyUser':
        return requirement.users.includes(ctx.userId);

      case 'anyRole':
        if (!ctx.roles || ctx.roles.length === 0) {
          return false;
        }
        return requirement.roles.some((role) => ctx.roles!.includes(role));

      case 'allRoles':
        if (!ctx.roles || ctx.roles.length === 0) {
          return false;
        }
        return requirement.roles.every((role) => ctx.roles!.includes(role));

      default:
        return false;
    }
  }
}
