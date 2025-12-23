import { ServiceProvider, type Application, ConfigRepository, type Token } from '@stratumjs/core';
import type { DiscordRuntime } from '@stratumjs/discord';
import {
  mapGuildMemberAdd,
  mapGuildMemberRemove,
  mapMessageCreate,
  mapReactionAdd,
} from './internal/mappings.js';

// Import type augmentations (side-effect import for declaration merging)
import type {} from './EventSchemas.d.ts';

/**
 * Service provider for Discord events plugin.
 * Registers hooks with DiscordRuntime and emits framework events.
 */
export class DiscordEventsProvider extends ServiceProvider {
  /**
   * Register phase: no-op (hooks registered in boot)
   */
  register(): void {
    // No registration needed - hooks are set up in boot()
  }

  /**
   * Boot phase: register Discord runtime hooks and emit framework events.
   */
  async boot(): Promise<void> {
    const config = this.container.resolve<ConfigRepository>(ConfigRepository);
    const app = this.app as Application;

    // Check if plugin is enabled
    const enabled = config.get<boolean>('plugins.discordEvents.enabled', true);
    if (!enabled) {
      return;
    }

    // Check if Discord runtime is active
    // Access runtime via private property (we know Application structure)
    // This is safe because we're a first-party plugin
    const runtime = (app as unknown as { runtime: { constructor: { name: string } } | null }).runtime;
    if (!runtime || runtime.constructor.name !== 'DiscordRuntime') {
      // Not a Discord runtime, do nothing
      return;
    }

    // Cast to DiscordRuntime to access internal hooks
    // This is safe because we checked the constructor name
    const discordRuntime = runtime as unknown as {
      _on(
        event: 'guildMemberAdd' | 'guildMemberRemove' | 'messageCreate' | 'reactionAdd',
        handler: (payload: unknown) => void,
      ): void;
    };

    // Get event bus
    const eventBus = app.getEvents();

    // Register hooks based on config
    const eventsConfig = config.get<{
      guildMemberJoined?: boolean;
      guildMemberLeft?: boolean;
      messageCreated?: boolean;
      reactionAdded?: boolean;
    }>('plugins.discordEvents.events', {});

    // Guild member joined
    if (eventsConfig.guildMemberJoined !== false) {
      discordRuntime._on('guildMemberAdd', (payload) => {
        const mapped = mapGuildMemberAdd(payload);
        if (mapped) {
          eventBus.emit('guild.member.joined' as any, mapped).catch((error) => {
            console.error('Error emitting guild.member.joined event:', error);
          });
        }
      });
    }

    // Guild member left
    if (eventsConfig.guildMemberLeft !== false) {
      discordRuntime._on('guildMemberRemove', (payload) => {
        const mapped = mapGuildMemberRemove(payload);
        if (mapped) {
          eventBus.emit('guild.member.left' as any, mapped).catch((error) => {
            console.error('Error emitting guild.member.left event:', error);
          });
        }
      });
    }

    // Message created
    if (eventsConfig.messageCreated === true) {
      discordRuntime._on('messageCreate', (payload) => {
        const mapped = mapMessageCreate(payload);
        if (mapped) {
          eventBus.emit('message.created' as any, mapped).catch((error) => {
            console.error('Error emitting message.created event:', error);
          });
        }
      });
    }

    // Reaction added
    if (eventsConfig.reactionAdded === true) {
      discordRuntime._on('reactionAdd', (payload) => {
        const mapped = mapReactionAdd(payload);
        if (mapped) {
          eventBus.emit('reaction.added' as any, mapped).catch((error) => {
            console.error('Error emitting reaction.added event:', error);
          });
        }
      });
    }
  }
}
