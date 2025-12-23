import {
  createApplication,
  ServiceProvider,
  Command,
  type CommandContext,
  InMemoryRuntime,
  Permissions,
  RateLimits,
  PermissionsGuardMiddleware,
  RateLimitMiddleware,
  InMemoryRateLimiter,
  type Listener,
} from '@stratumjs/core';
import { LoggerPlugin } from '@stratumjs/plugin-logger';

// Services (business logic)
class PingService {
  handle(userId: string): string {
    return `Pong! (invoked by user ${userId})`;
  }
}

class AdminService {
  handle(): string {
    return 'Admin command executed!';
  }
}

class SpamService {
  handle(): string {
    return 'Spam command executed!';
  }
}

class AuditService {
  record(event: string, payload: Record<string, unknown>): void {
    console.log(`[AUDIT] ${event}:`, payload);
  }
}

// Commands (thin orchestrators)
class PingCommand extends Command {
  static inject = [PingService];
  readonly name = 'ping';
  description = 'Health check command';

  constructor(private readonly ping: PingService) {
    super();
  }

  async execute(context: CommandContext): Promise<void> {
    const message = this.ping.handle(context.userId);
    await context.reply(message);
  }
}

class AdminCommand extends Command {
  static inject = [AdminService];
  readonly name = 'admin';
  description = 'Admin-only command';

  constructor(private readonly admin: AdminService) {
    super();
  }

  async execute(context: CommandContext): Promise<void> {
    await context.reply(this.admin.handle());
  }
}

class SpamCommand extends Command {
  static inject = [SpamService];
  readonly name = 'spam';
  description = 'Rate-limited command (1 per 3 seconds)';

  constructor(private readonly spam: SpamService) {
    super();
  }

  async execute(context: CommandContext): Promise<void> {
    await context.reply(this.spam.handle());
  }
}

// Listener demonstrating service reuse beyond commands
class CommandAuditListener implements Listener<'command.executed'> {
  static inject = [AuditService];
  constructor(private readonly audit: AuditService) {}
  handle(payload: { name: string; userId: string; guildId?: string }): void {
    this.audit.record('command.executed', payload);
  }
}

/**
 * Example service provider demonstrating middleware and command metadata.
 */
class AppServiceProvider extends ServiceProvider {
  register(): void {
    // Services
    this.service(AuditService);
    // Logger is optional; if not registered, PingService will still work
    this.service(PingService);
    this.service(AdminService);
    this.service(SpamService);
    this.service(InMemoryRateLimiter); // usable by middleware

    // Commands (transient by default)
    this.command(PingCommand, { permissions: Permissions.allowAll() });
    this.command(AdminCommand, { permissions: Permissions.ownerOnly() });
    this.command(SpamCommand, {
      permissions: Permissions.allowAll(),
      rateLimit: RateLimits.perUser(1, 3_000),
    });

    // Middleware (permissions + rate limiting)
    const RateLimitMiddlewareToken = RateLimitMiddleware;
    this.container.singleton(RateLimitMiddlewareToken, () => {
      const rateLimiter = this.container.resolve(InMemoryRateLimiter);
      return new RateLimitMiddleware(rateLimiter);
    });
    this.middleware([PermissionsGuardMiddleware, RateLimitMiddlewareToken]);

    // Event listeners (audit command executions)
    const CommandAuditListenerToken = CommandAuditListener;
    this.container.singleton(CommandAuditListenerToken, () => new CommandAuditListener(
      this.container.resolve(AuditService),
    ));
    this.listen('command.executed', CommandAuditListenerToken);
  }

  async boot(): Promise<void> {
    // Boot phase: any initialization needed
  }
}

/**
 * Example bot demonstrating command registry and in-memory runtime.
 */
async function main() {
  // Create application with configuration
  const app = createApplication({
    appLayer: {
      app: {
        name: 'Example Bot',
        env: 'development',
      },
      plugins: {
        logger: {
          enabled: true,
        },
      },
    },
    pluginLayers: LoggerPlugin.config ? [LoggerPlugin.config] : [],
  });

  // Register service providers (including logger plugin)
  app.register(new AppServiceProvider());
  for (const ProviderClass of LoggerPlugin.providers) {
    app.register(new ProviderClass());
  }

  // Set in-memory runtime for testing/development
  const runtime = new InMemoryRuntime(app);
  app.setRuntime(runtime);

  // Boot the application (providers boot, but runtime does not start yet)
  await app.boot();

  // Start the runtime explicitly
  await app.start();

  // Simulate command invocations using the in-memory runtime
  // In a real Discord bot, these would come from Discord events
  
  console.log('\n=== Testing ping command (allowed for all) ===');
  await runtime.invokeCommand('ping', {
    commandName: 'ping',
    args: [],
    userId: 'user123',
  });

  console.log('\n=== Testing admin command (owner only - should fail) ===');
  await runtime.invokeCommand('admin', {
    commandName: 'admin',
    args: [],
    userId: 'user123', // Not owner
  });

  console.log('\n=== Testing admin command as owner (should succeed) ===');
  await runtime.invokeCommand('admin', {
    commandName: 'admin',
    args: [],
    userId: 'owner123',
    isOwner: true,
  });

  console.log('\n=== Testing rate-limited spam command ===');
  await runtime.invokeCommand('spam', {
    commandName: 'spam',
    args: [],
    userId: 'user123',
  });

  console.log('\n=== Testing spam command again (should be rate limited) ===');
  await runtime.invokeCommand('spam', {
    commandName: 'spam',
    args: [],
    userId: 'user123',
  });

  // Demonstrate that commands are resolved through the container
  // Multiple invocations use the same singleton instance
  const command1 = app.getContainer().resolve(PingCommandToken);
  const command2 = app.getContainer().resolve(PingCommandToken);
  console.log(`Command singleton check: ${command1 === command2 ? 'same instance' : 'different instances'}`);

  // List all registered commands (useful for introspection)
  const commands = app.getCommands().list();
  console.log(`Registered commands: ${commands.map(c => c.name).join(', ')}`);

  // Stop the runtime
  await app.stop();

  console.log('Example bot completed successfully');
}

main().catch(console.error);
