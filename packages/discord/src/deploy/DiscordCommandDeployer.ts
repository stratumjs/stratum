import { REST, Routes } from 'discord.js';
import type { CommandManifestEntry, ConfigRepository } from '@stratumjs/core';

/**
 * Deploys command manifests to Discord via REST API.
 * Does not require an active websocket connection or runtime.
 */
export class DiscordCommandDeployer {
  /**
   * Configuration repository
   */
  private readonly config: ConfigRepository;

  /**
   * Discord REST client (internal implementation detail)
   */
  private rest: REST | null = null;

  constructor(config: ConfigRepository) {
    this.config = config;
  }

  /**
   * Deploy commands to Discord.
   * 
   * @param manifest - Command manifest entries to deploy
   * @throws Error if deployment fails
   */
  async deploy(manifest: CommandManifestEntry[]): Promise<void> {
    const token = this.config.get<string>('discord.token');
    const applicationId = this.config.get<string>('discord.applicationId');
    const guildId = this.config.get<string>('discord.guildId');

    if (!token) {
      throw new Error('Discord token is required for deployment');
    }

    if (!applicationId) {
      throw new Error('Discord application ID is required for deployment');
    }

    // Initialize REST client
    this.rest = new REST().setToken(token);

    // Convert manifest to Discord.js command format
    const commands = manifest.map((entry) => ({
      name: entry.name,
      description: entry.description,
    }));

    // Log what we're deploying
    const commandNames = commands.map((cmd) => cmd.name).join(', ');
    console.log(`Deploying ${commands.length} command(s): ${commandNames}`);

    try {
      if (guildId) {
        // Deploy to guild (faster, for development/testing)
        await this.rest.put(
          Routes.applicationGuildCommands(applicationId, guildId),
          { body: commands },
        );
        console.log(`Successfully deployed commands to guild ${guildId}`);
      } else {
        // Deploy globally (takes up to 1 hour to propagate)
        await this.rest.put(
          Routes.applicationCommands(applicationId),
          { body: commands },
        );
        console.log('Successfully deployed commands globally');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to deploy commands: ${errorMessage}`);
    }
  }
}
