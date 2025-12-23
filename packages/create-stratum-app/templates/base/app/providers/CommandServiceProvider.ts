import { ServiceProvider, Permissions } from '@stratumjs/core';
import { PingCommand } from '../commands/PingCommand.js';
import { PingService } from '../services/PingService.js';

/**
 * Service provider for registering commands.
 * Add your command bindings and registrations here.
 */
export class CommandServiceProvider extends ServiceProvider {
  register(): void {
    // Bind services (business logic)
    this.service(PingService);

    // Register commands (thin orchestrators)
    this.command(PingCommand, {
      permissions: Permissions.allowAll(),
    });

    // Add more commands here using this.command(...)
  }

  async boot(): Promise<void> {
    // Boot-time command initialization (if needed)
  }
}
