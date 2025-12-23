import type { Plugin } from '@stratumjs/core';
import { DiscordEventsProvider } from './DiscordEventsProvider.js';

/**
 * Discord Events Plugin
 * 
 * Provides framework events for Discord activity (member joins, messages, reactions).
 * All events are framework-safe and contain only serializable primitive types.
 */
export const DiscordEventsPlugin: Plugin = {
  name: '@stratumjs/plugin-discord-events',
  providers: [DiscordEventsProvider],
  config: {
    plugins: {
      discordEvents: {
        enabled: true,
        events: {
          guildMemberJoined: true,
          guildMemberLeft: true,
          messageCreated: false,
          reactionAdded: false,
        },
      },
    },
  },
};
