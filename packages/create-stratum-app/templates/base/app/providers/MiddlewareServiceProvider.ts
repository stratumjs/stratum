import { ServiceProvider, PermissionsGuardMiddleware } from '@stratumjs/core';

/**
 * Service provider for global middleware.
 * Register middleware that should run on all commands.
 */
export class MiddlewareServiceProvider extends ServiceProvider {
  register(): void {
    // Register global middleware
    // Order matters: middleware runs in the order registered
    this.middleware([
      PermissionsGuardMiddleware,
      // Add more middleware here
    ]);
  }

  async boot(): Promise<void> {
    // Boot-time middleware initialization
  }
}
