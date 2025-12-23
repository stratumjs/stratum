import type { ConfigValue } from '@stratumjs/core';

/**
 * Plugin configuration.
 */
export const pluginsConfig: Record<string, ConfigValue> = {
  plugins: {
    logger: {
      enabled: true,
      level: 'info',
      include: {
        runtime: true,
        commands: true,
        permissions: true,
        rateLimit: true,
        discordEvents: false,
      },
    },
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
};
