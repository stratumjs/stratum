import { ServiceProvider, type Listener, type Token, ConfigRepository, type Application } from '@stratumjs/core';
import { LoggerService } from './LoggerService.js';
import type { LogLevel } from './types.js';
import { safeError } from './utils.js';

/**
 * Logger service token for DI container.
 */
export const LoggerServiceToken: Token<LoggerService> = 'LoggerService';

/**
 * Service provider for the logger plugin.
 * Registers LoggerService and subscribes to framework events.
 */
export class LoggerProvider extends ServiceProvider {
  /**
   * Register phase: bind LoggerService.
   */
  register(): void {
    const config = this.container.resolve<ConfigRepository>(ConfigRepository);
    const app = this.app as Application;

    // Get configuration
    const enabled = config.get<boolean>('plugins.logger.enabled', true);
    const level = config.get<LogLevel>('plugins.logger.level', 'info');
    const appName = config.get<string>('app.name', undefined);

    if (!enabled) {
      return; // Plugin disabled, don't register service
    }

    // Bind LoggerService as singleton
    this.container.singleton(LoggerServiceToken, () => {
      return new LoggerService({
        level,
        appName,
      });
    });
  }

  /**
   * Boot phase: subscribe to framework events conditionally.
   */
  async boot(): Promise<void> {
    const config = this.container.resolve<ConfigRepository>(ConfigRepository);
    const eventBus = (this.app as Application).getEvents();

    // Check if plugin is enabled
    const enabled = config.get<boolean>('plugins.logger.enabled', true);
    if (!enabled) {
      return;
    }

    // Get include flags
    const include = config.get<{
      runtime?: boolean;
      commands?: boolean;
      permissions?: boolean;
      rateLimit?: boolean;
      discordEvents?: boolean;
    }>('plugins.logger.include', {
      runtime: true,
      commands: true,
      permissions: true,
      rateLimit: true,
      discordEvents: false,
    });

    // Resolve logger service
    const logger = this.container.resolve<LoggerService>(LoggerServiceToken);

    // Runtime events
    if (include.runtime !== false) {
      this.registerRuntimeListeners(logger, eventBus);
    }

    // Command events
    if (include.commands !== false) {
      this.registerCommandListeners(logger, eventBus);
    }

    // Permission/rate limit events (already covered by commands, but can be separate)
    if (include.permissions !== false || include.rateLimit !== false) {
      // These are already handled by command listeners, but we can add specific ones if needed
    }

    // Discord events (if plugin is available)
    if (include.discordEvents === true) {
      this.registerDiscordEventListeners(logger, eventBus);
    }
  }

  /**
   * Register listeners for runtime events.
   */
  private registerRuntimeListeners(logger: LoggerService, eventBus: any): void {
    // Runtime started
    class RuntimeStartedListener implements Listener<'runtime.started'> {
      constructor(private readonly logger: LoggerService) {}
      handle(payload: { runtime: string }): void {
        this.logger.info('Runtime started', { runtime: payload.runtime });
      }
    }

    // Runtime stopped
    class RuntimeStoppedListener implements Listener<'runtime.stopped'> {
      constructor(private readonly logger: LoggerService) {}
      handle(payload: { runtime: string }): void {
        this.logger.info('Runtime stopped', { runtime: payload.runtime });
      }
    }

    const StartedToken: Token<Listener<'runtime.started'>> = 'RuntimeStartedListener';
    const StoppedToken: Token<Listener<'runtime.stopped'>> = 'RuntimeStoppedListener';

    this.container.singleton(StartedToken, () => new RuntimeStartedListener(logger));
    this.container.singleton(StoppedToken, () => new RuntimeStoppedListener(logger));

    this.listen('runtime.started', StartedToken);
    this.listen('runtime.stopped', StoppedToken);
  }

  /**
   * Register listeners for command events.
   */
  private registerCommandListeners(logger: LoggerService, eventBus: any): void {
    // Command executed
    class CommandExecutedListener implements Listener<'command.executed'> {
      constructor(private readonly logger: LoggerService) {}
      handle(payload: { name: string; durationMs: number; userId: string; guildId?: string }): void {
        this.logger.info('Command executed', {
          command: payload.name,
          userId: payload.userId,
          guildId: payload.guildId,
          durationMs: payload.durationMs,
        });
      }
    }

    // Command failed
    class CommandFailedListener implements Listener<'command.failed'> {
      constructor(private readonly logger: LoggerService) {}
      handle(payload: { name: string; error: unknown; userId: string; guildId?: string }): void {
        const errorInfo = safeError(payload.error);
        this.logger.error('Command failed', {
          command: payload.name,
          userId: payload.userId,
          guildId: payload.guildId,
          error: errorInfo,
        });
      }
    }

    // Command denied
    class CommandDeniedListener implements Listener<'command.denied'> {
      constructor(private readonly logger: LoggerService) {}
      handle(payload: { name: string; reason: 'permissions'; userId: string; guildId?: string }): void {
        this.logger.warn('Command denied', {
          command: payload.name,
          reason: payload.reason,
          userId: payload.userId,
          guildId: payload.guildId,
        });
      }
    }

    // Command rate limited
    class CommandRateLimitedListener implements Listener<'command.rate_limited'> {
      constructor(private readonly logger: LoggerService) {}
      handle(payload: { name: string; retryAfterMs: number; userId: string; guildId?: string }): void {
        this.logger.warn('Command rate limited', {
          command: payload.name,
          userId: payload.userId,
          guildId: payload.guildId,
          retryAfterMs: payload.retryAfterMs,
        });
      }
    }

    const ExecutedToken: Token<Listener<'command.executed'>> = 'CommandExecutedListener';
    const FailedToken: Token<Listener<'command.failed'>> = 'CommandFailedListener';
    const DeniedToken: Token<Listener<'command.denied'>> = 'CommandDeniedListener';
    const RateLimitedToken: Token<Listener<'command.rate_limited'>> = 'CommandRateLimitedListener';

    this.container.singleton(ExecutedToken, () => new CommandExecutedListener(logger));
    this.container.singleton(FailedToken, () => new CommandFailedListener(logger));
    this.container.singleton(DeniedToken, () => new CommandDeniedListener(logger));
    this.container.singleton(RateLimitedToken, () => new CommandRateLimitedListener(logger));

    this.listen('command.executed', ExecutedToken);
    this.listen('command.failed', FailedToken);
    this.listen('command.denied', DeniedToken);
    this.listen('command.rate_limited', RateLimitedToken);
  }

  /**
   * Register listeners for Discord events (if enabled).
   */
  private registerDiscordEventListeners(logger: LoggerService, eventBus: any): void {
    // Try to register Discord event listeners
    // These will only work if the Discord events plugin is loaded
    try {
      // Guild member joined
      class GuildMemberJoinedListener implements Listener<any> {
        constructor(private readonly logger: LoggerService) {}
        handle(payload: { guildId: string; userId: string }): void {
          this.logger.debug('Guild member joined', {
            guildId: payload.guildId,
            userId: payload.userId,
          });
        }
      }

      // Guild member left
      class GuildMemberLeftListener implements Listener<any> {
        constructor(private readonly logger: LoggerService) {}
        handle(payload: { guildId: string; userId: string }): void {
          this.logger.debug('Guild member left', {
            guildId: payload.guildId,
            userId: payload.userId,
          });
        }
      }

      // Message created
      class MessageCreatedListener implements Listener<any> {
        constructor(private readonly logger: LoggerService) {}
        handle(payload: { guildId?: string; channelId: string; userId: string; content: string }): void {
          this.logger.debug('Message created', {
            guildId: payload.guildId,
            channelId: payload.channelId,
            userId: payload.userId,
            contentLength: payload.content.length,
          });
        }
      }

      // Reaction added
      class ReactionAddedListener implements Listener<any> {
        constructor(private readonly logger: LoggerService) {}
        handle(payload: { guildId?: string; channelId: string; messageId: string; userId: string; emoji: string }): void {
          this.logger.debug('Reaction added', {
            guildId: payload.guildId,
            channelId: payload.channelId,
            messageId: payload.messageId,
            userId: payload.userId,
            emoji: payload.emoji,
          });
        }
      }

      const JoinedToken: Token<Listener<any>> = 'GuildMemberJoinedListener';
      const LeftToken: Token<Listener<any>> = 'GuildMemberLeftListener';
      const MessageToken: Token<Listener<any>> = 'MessageCreatedListener';
      const ReactionToken: Token<Listener<any>> = 'ReactionAddedListener';

      this.container.singleton(JoinedToken, () => new GuildMemberJoinedListener(logger));
      this.container.singleton(LeftToken, () => new GuildMemberLeftListener(logger));
      this.container.singleton(MessageToken, () => new MessageCreatedListener(logger));
      this.container.singleton(ReactionToken, () => new ReactionAddedListener(logger));

      this.listen('guild.member.joined' as any, JoinedToken);
      this.listen('guild.member.left' as any, LeftToken);
      this.listen('message.created' as any, MessageToken);
      this.listen('reaction.added' as any, ReactionToken);
    } catch (error) {
      // Discord events plugin not available, silently skip
      // This is expected if the plugin isn't loaded
    }
  }
}
