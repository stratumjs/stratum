import type { ConfigValue } from '@stratumjs/core';

/**
 * Discord runtime configuration.
 * Values are loaded from environment variables.
 */
export const discordConfig: Record<string, ConfigValue> = {
  discord: {
    token: process.env.DISCORD_TOKEN || '',
    applicationId: process.env.DISCORD_APPLICATION_ID || '',
    guildId: process.env.DISCORD_GUILD_ID || undefined,
    ownerIds: process.env.DISCORD_OWNER_IDS
      ? process.env.DISCORD_OWNER_IDS.split(',').map((id) => id.trim())
      : [],
    intents: ['Guilds', 'GuildMembers', 'GuildMessages', 'MessageContent'],
  },
};
