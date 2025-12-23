/**
 * Permission requirement types.
 * Transport-agnostic permission model.
 */
export type PermissionRequirement =
  | { type: 'allowAll' }
  | { type: 'ownerOnly' }
  | { type: 'anyRole'; roles: string[] }
  | { type: 'allRoles'; roles: string[] }
  | { type: 'anyUser'; users: string[] };

/**
 * Permission requirement helpers.
 * Provides a fluent API for defining permission requirements.
 */
export const Permissions = {
  /**
   * Allow all users to execute the command.
   */
  allowAll(): PermissionRequirement {
    return { type: 'allowAll' };
  },

  /**
   * Restrict command to bot owners only.
   */
  ownerOnly(): PermissionRequirement {
    return { type: 'ownerOnly' };
  },

  /**
   * Require user to have at least one of the specified roles.
   */
  anyRole(...roles: string[]): PermissionRequirement {
    return { type: 'anyRole', roles };
  },

  /**
   * Require user to have all of the specified roles.
   */
  allRoles(...roles: string[]): PermissionRequirement {
    return { type: 'allRoles', roles };
  },

  /**
   * Restrict command to specific users by ID.
   */
  anyUser(...users: string[]): PermissionRequirement {
    return { type: 'anyUser', users };
  },
};
