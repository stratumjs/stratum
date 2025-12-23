/**
 * Configuration for Discord runtime adapter.
 * Minimal typed configuration without exposing Discord.js internals.
 */
export interface DiscordConfig {
  /**
   * Discord bot token
   */
  token: string;

  /**
   * Discord application ID (optional for now)
   */
  applicationId?: string;

  /**
   * Guild ID for development/testing (optional)
   */
  guildId?: string;

  /**
   * Gateway intents as string names to avoid leaking Discord.js enums
   */
  intents?: string[];

  /**
   * Bot owner user IDs.
   * Used to set isOwner flag in command context.
   */
  ownerIds?: string[];
}
