import { ServiceProvider } from '@stratumjs/core';
import type { Application } from '@stratumjs/core';

/**
 * Main application service provider.
 * Register core services, middleware, and application-level bindings here.
 */
export class AppServiceProvider extends ServiceProvider {
  register(): void {
    // Register application-level services
    // Example: this.container.singleton(SomeServiceToken, () => new SomeService());
  }

  async boot(): Promise<void> {
    // Boot-time initialization
    // Example: const service = this.container.resolve(SomeServiceToken);
  }
}
