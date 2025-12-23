import {
  createApplication,
  ServiceProvider,
  Command,
  type CommandContext,
  type Token,
  Permissions,
  RateLimits,
  PermissionsGuardMiddleware,
  RateLimitMiddleware,
  InMemoryRateLimiter,
  type RateLimiter,
  validateConfig,
  RuntimeConfigSchema,
  type Listener,
} from '@stratumjs/core';
import { DiscordRuntime } from '@stratumjs/discord';
import { DiscordEventsPlugin } from '@stratumjs/plugin-discord-events';

// Import type augmentations for Discord events
import '@stratumjs/plugin-discord-events';

/**
 * Ping command that replies with "pong".
 */
class PingCommand extends Command {
  readonly name = 'ping';
  description = 'Health check command that responds with pong';

  async execute(context: CommandContext): Promise<void> {
    await context.reply('Pong!');
  }
}

/**
 * Admin command restricted to owners only.
 */
class AdminCommand extends Command {
  readonly name = 'admin';
  description = 'Admin-only command for bot owners';

  async execute(context: CommandContext): Promise<void> {
    await context.reply('Admin command executed successfully!');
  }
}

/**
 * Rate-limited command for testing rate limiting.
 */
class SpamCommand extends Command {
  readonly name = 'spam';
  description = 'Rate-limited command (2 per 5 seconds)';

  async execute(context: CommandContext): Promise<void> {
    await context.reply('Spam command executed!');
  }
}

/**
 * Command tokens for DI container resolution.
 */
const PingCommandToken: Token<Command> = PingCommand;
const AdminCommandToken: Token<Command> = AdminCommand;
const SpamCommandToken: Token<Command> = SpamCommand;

/**
 * Rate limiter token.
 */
const RateLimiterToken: Token<RateLimiter> = 'RateLimiter';

/**
 * Service provider that binds commands, middleware, and services.
 */
class AppServiceProvider extends ServiceProvider {
  register(): void {
    // Bind rate limiter service
    this.container.singleton(RateLimiterToken, () => new InMemoryRateLimiter());

    // Bind commands as singletons
    this.container.singleton(PingCommandToken, () => new PingCommand());
    this.container.singleton(AdminCommandToken, () => new AdminCommand());
    this.container.singleton(SpamCommandToken, () => new SpamCommand());

    // Bind rate limit middleware (requires rate limiter)
    const RateLimitMiddlewareToken: Token<RateLimitMiddleware> = 'RateLimitMiddleware';
    this.container.singleton(RateLimitMiddlewareToken, () => {
      const rateLimiter = this.container.resolve(RateLimiterToken);
      return new RateLimitMiddleware(rateLimiter);
    });

    // Register global middleware (order matters: permissions first, then rate limiting)
    this.middleware([
      PermissionsGuardMiddleware,
      RateLimitMiddlewareToken,
    ]);

    // Register commands with metadata
    this.commands([
      {
        name: 'ping',
        description: 'Health check command that responds with pong',
        handler: PingCommandToken,
        metadata: {
          permissions: Permissions.allowAll(),
        },
      },
      {
        name: 'admin',
        description: 'Admin-only command for bot owners',
        handler: AdminCommandToken,
        metadata: {
          permissions: Permissions.ownerOnly(),
        },
      },
      {
        name: 'spam',
        description: 'Rate-limited command (2 per 5 seconds)',
        handler: SpamCommandToken,
        metadata: {
          permissions: Permissions.allowAll(),
          rateLimit: RateLimits.perUser(2, 5_000), // 2 requests per 5 seconds
        },
      },
    ]);
  }

  async boot(): Promise<void> {
    // Boot phase: any initialization needed
  }
}

/**
 * Listener for guild member joined events.
 */
class MemberJoinListener implements Listener<any> {
  handle(payload: { guildId: string; userId: string }): void {
    console.log(`[EVENT] Member ${payload.userId} joined guild ${payload.guildId}`);
  }
}

/**
 * Listener for message created events.
 */
class MessageCreatedListener implements Listener<any> {
  handle(payload: { guildId?: string; channelId: string; userId: string; content: string }): void {
    const location = payload.guildId ? `guild ${payload.guildId}` : 'DM';
    console.log(`[EVENT] Message in ${location} (${payload.channelId}) from ${payload.userId}: ${payload.content.substring(0, 50)}`);
  }
}

const MemberJoinListenerToken: Token<Listener<any>> = 'MemberJoinListener';
const MessageCreatedListenerToken: Token<Listener<any>> = 'MessageCreatedListener';

/**
 * Create and configure the application.
 * Exported for use by CLI tools (deployment) and runtime.
 */
export function createApp() {
  const app = createApplication({
    appLayer: {
      app: {
        name: 'Discord Bot Example',
        env: 'development',
      },
      discord: {
        intents: ['Guilds', 'GuildMembers', 'GuildMessages', 'MessageContent'], // Intents for events
      },
      plugins: {
        discordEvents: {
          enabled: true,
          events: {
            guildMemberJoined: true,
            guildMemberLeft: true,
            messageCreated: true, // Enable message events
            reactionAdded: false,
          },
        },
      },
    },
    pluginLayers: DiscordEventsPlugin.config ? [DiscordEventsPlugin.config] : [],
  });

  // Register service provider
  app.register(new AppServiceProvider());

  // Register Discord events plugin providers
  for (const ProviderClass of DiscordEventsPlugin.providers) {
    app.register(new ProviderClass());
  }

  // Register event listeners
  class EventListenerProvider extends ServiceProvider {
    register(): void {
      // Bind listeners
      this.container.singleton(MemberJoinListenerToken, () => new MemberJoinListener());
      this.container.singleton(MessageCreatedListenerToken, () => new MessageCreatedListener());

      // Register listeners (type assertions needed due to declaration merging)
      this.listen('guild.member.joined' as any, MemberJoinListenerToken);
      this.listen('message.created' as any, MessageCreatedListenerToken);
    }

    async boot(): Promise<void> {
      // No boot-time initialization needed
    }
  }

  app.register(new EventListenerProvider());

  return app;
}

/**
 * Main application entry point.
 * Runs the bot with Discord runtime.
 */
async function main() {
  // Create application (config loaded from environment via createApplication)
  const app = createApp();

  // Boot the application
  await app.boot();

  // Validate runtime configuration before starting
  validateConfig(app.config, RuntimeConfigSchema, 'Discord runtime');

  // Set Discord runtime (reads config from app.config)
  app.setRuntime(new DiscordRuntime(app));

  // Start the runtime (connects to Discord)
  await app.start();

  console.log('Discord bot is running! Press Ctrl+C to stop.');

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\nShutting down...');
    await app.stop();
    process.exit(0);
  });
}

// Only run main if this file is executed directly (not imported)
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}
