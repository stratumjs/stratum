/**
 * Internal Discord.js client creation and configuration.
 * Keeps Discord.js types isolated within this module.
 */

import { Client, GatewayIntentBits } from 'discord.js';

/**
 * Map string intent names to Discord.js GatewayIntentBits values.
 * Internal helper to avoid exposing Discord.js enums.
 */
function mapIntentNames(intentNames: string[]): number {
  const intentMap: Record<string, number> = {
    Guilds: GatewayIntentBits.Guilds,
    GuildMembers: GatewayIntentBits.GuildMembers,
    GuildModeration: GatewayIntentBits.GuildModeration,
    GuildEmojisAndStickers: GatewayIntentBits.GuildEmojisAndStickers,
    GuildIntegrations: GatewayIntentBits.GuildIntegrations,
    GuildWebhooks: GatewayIntentBits.GuildWebhooks,
    GuildInvites: GatewayIntentBits.GuildInvites,
    GuildVoiceStates: GatewayIntentBits.GuildVoiceStates,
    GuildPresences: GatewayIntentBits.GuildPresences,
    GuildMessages: GatewayIntentBits.GuildMessages,
    GuildMessageReactions: GatewayIntentBits.GuildMessageReactions,
    GuildMessageTyping: GatewayIntentBits.GuildMessageTyping,
    DirectMessages: GatewayIntentBits.DirectMessages,
    DirectMessageReactions: GatewayIntentBits.DirectMessageReactions,
    DirectMessageTyping: GatewayIntentBits.DirectMessageTyping,
    MessageContent: GatewayIntentBits.MessageContent,
    GuildScheduledEvents: GatewayIntentBits.GuildScheduledEvents,
    AutoModerationConfiguration: GatewayIntentBits.AutoModerationConfiguration,
    AutoModerationExecution: GatewayIntentBits.AutoModerationExecution,
  };

  return intentNames.reduce((acc, name) => {
    const intent = intentMap[name];
    if (intent) {
      acc |= intent;
    }
    return acc;
  }, 0);
}

/**
 * Create and configure a Discord.js client.
 * Internal implementation detail - returns Discord.js Client type.
 */
export function createDiscordClient(config: {
  token: string;
  intents?: string[];
}): Client {
  // Map string intent names to Discord.js GatewayIntentBits
  // Default to minimal intents if none specified
  const intentNames = config.intents ?? ['Guilds'];
  const intents = mapIntentNames(intentNames);

  return new Client({
    intents: intents || GatewayIntentBits.Guilds,
  });
}
