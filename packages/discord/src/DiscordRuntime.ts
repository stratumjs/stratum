import type { Runtime } from '@stratumjs/core';
import type { Application } from '@stratumjs/core';
import { createDiscordClient } from './internal/client.js';
import { mapInteractionToContext } from './internal/mapping.js';
import type { Client, ChatInputCommandInteraction } from 'discord.js';

/**
 * Discord runtime adapter.
 * Implements the Runtime interface using Discord.js internally.
 * No Discord.js types are exposed in the public API.
 */
export class DiscordRuntime implements Runtime {
  /**
   * Application instance
   */
  private readonly app: Application;

  /**
   * Discord.js client (internal implementation detail)
   */
  private client: Client | null = null;

  /**
   * Registered hooks for Discord events.
   * Internal API for first-party plugins only.
   */
  private readonly hooks = new Map<
    'guildMemberAdd' | 'guildMemberRemove' | 'messageCreate' | 'reactionAdd',
    Array<(payload: unknown) => void>
  >();

  constructor(app: Application) {
    this.app = app;
  }

  /**
   * Register a hook for Discord events.
   * Internal API for first-party plugins only.
   * 
   * @param event - Discord event name
   * @param handler - Handler function that receives normalized payload
   */
  _on(
    event: 'guildMemberAdd' | 'guildMemberRemove' | 'messageCreate' | 'reactionAdd',
    handler: (payload: unknown) => void,
  ): void {
    const handlers = this.hooks.get(event) ?? [];
    handlers.push(handler);
    this.hooks.set(event, handlers);
  }

  /**
   * Get Discord configuration from application config.
   */
  private getDiscordConfig(): {
    token: string;
    applicationId?: string;
    guildId?: string;
    ownerIds?: string[];
    intents?: string[];
  } {
    const config = this.app.config;
    try {
      return {
        token: config.get<string>('discord.token'),
        applicationId: config.get<string>('discord.applicationId'),
        guildId: config.get<string>('discord.guildId'),
        ownerIds: config.get<string[]>('discord.ownerIds', []),
        intents: config.get<string[]>('discord.intents'),
      };
    } catch (error) {
      throw new Error(`Discord configuration missing: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Start the Discord runtime.
   * Logs in the Discord client and sets up event listeners.
   */
  async start(): Promise<void> {
    if (this.client) {
      return; // Already started
    }

    const discordConfig = this.getDiscordConfig();
    this.client = createDiscordClient(discordConfig);

    // Set up interaction handler
    this.client.on('interactionCreate', async (interaction) => {
      // Only handle chat input commands (slash commands)
      if (!interaction.isChatInputCommand()) {
        return;
      }

      await this.handleInteraction(interaction);
    });

    // Set up Discord event hooks
    this.setupEventHooks();

    // Log in to Discord
    await this.client.login(discordConfig.token);
  }

  /**
   * Set up Discord.js event listeners and invoke registered hooks.
   */
  private setupEventHooks(): void {
    if (!this.client) {
      return;
    }

    // Guild member add
    const guildMemberAddHandlers = this.hooks.get('guildMemberAdd');
    if (guildMemberAddHandlers && guildMemberAddHandlers.length > 0) {
      this.client.on('guildMemberAdd', (member) => {
        for (const handler of guildMemberAddHandlers) {
          try {
            handler(member);
          } catch (error) {
            console.error('Error in guildMemberAdd hook:', error);
          }
        }
      });
    }

    // Guild member remove
    const guildMemberRemoveHandlers = this.hooks.get('guildMemberRemove');
    if (guildMemberRemoveHandlers && guildMemberRemoveHandlers.length > 0) {
      this.client.on('guildMemberRemove', (member) => {
        for (const handler of guildMemberRemoveHandlers) {
          try {
            handler(member);
          } catch (error) {
            console.error('Error in guildMemberRemove hook:', error);
          }
        }
      });
    }

    // Message create
    const messageCreateHandlers = this.hooks.get('messageCreate');
    if (messageCreateHandlers && messageCreateHandlers.length > 0) {
      this.client.on('messageCreate', (message) => {
        for (const handler of messageCreateHandlers) {
          try {
            handler(message);
          } catch (error) {
            console.error('Error in messageCreate hook:', error);
          }
        }
      });
    }

    // Reaction add
    const reactionAddHandlers = this.hooks.get('reactionAdd');
    if (reactionAddHandlers && reactionAddHandlers.length > 0) {
      this.client.on('messageReactionAdd', (reaction, user) => {
        // Combine reaction and message for handler
        const payload = {
          ...reaction,
          message: reaction.message,
          user,
        };
        for (const handler of reactionAddHandlers) {
          try {
            handler(payload);
          } catch (error) {
            console.error('Error in reactionAdd hook:', error);
          }
        }
      });
    }
  }

  /**
   * Stop the Discord runtime.
   * Cleanly destroys the Discord client.
   */
  async stop(): Promise<void> {
    if (!this.client) {
      return;
    }

    this.client.destroy();
    this.client = null;
  }

  /**
   * Handle a Discord interaction.
   * Internal method that maps Discord interactions to framework commands.
   */
  private async handleInteraction(interaction: ChatInputCommandInteraction): Promise<void> {
    const commandName = interaction.commandName;

    // Check if command is registered
    const definition = this.app.getCommands().get(commandName);
    if (!definition) {
      // Command not registered - reply ephemerally with generic message
      try {
        await interaction.reply({
          content: 'This command is not available.',
          ephemeral: true,
        });
      } catch (error) {
        console.error('Failed to send error reply:', error);
      }
      return;
    }

    try {
      // Extract roles from member if available (Discord.js internal type)
      const memberRoles = interaction.member && 'roles' in interaction.member
        ? (interaction.member.roles as { cache?: Map<string, unknown> })?.cache
        : undefined;

      // Map Discord interaction to framework CommandContext
      const context = mapInteractionToContext(
        {
          commandName: interaction.commandName,
          user: interaction.user,
          guildId: interaction.guildId,
          member: memberRoles ? { roles: { cache: memberRoles } } : undefined,
          replied: interaction.replied,
          deferred: interaction.deferred,
          reply: async (options: { content: string; ephemeral?: boolean }) => {
            await interaction.reply(options);
          },
          followUp: async (options: { content: string; ephemeral?: boolean }) => {
            await interaction.followUp(options);
          },
        },
        this.getDiscordConfig().ownerIds,
      );

      // Use dispatcher instead of direct registry execution
      const dispatcher = this.app.getDispatcher();
      await dispatcher.dispatch(commandName, context);
    } catch (error) {
      // Command threw an error - reply ephemerally and log the real error
      console.error(`Error executing command ${commandName}:`, error);
      try {
        await interaction.reply({
          content: 'An error occurred while executing this command.',
          ephemeral: true,
        });
      } catch (replyError) {
        console.error('Failed to send error reply:', replyError);
      }
    }
  }
}
