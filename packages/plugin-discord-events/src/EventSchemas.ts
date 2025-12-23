/**
 * Discord framework event schemas.
 * These events are emitted by the Discord Events plugin and can be listened to
 * via the framework EventBus.
 * 
 * All payloads are serializable and contain only primitive types (strings, numbers, booleans).
 */

/**
 * Framework events for Discord activity.
 * These augment the base EventMap via declaration merging.
 */
export interface DiscordFrameworkEvents {
  /**
   * Emitted when a member joins a guild.
   */
  'guild.member.joined': {
    guildId: string;
    userId: string;
  };

  /**
   * Emitted when a member leaves a guild.
   */
  'guild.member.left': {
    guildId: string;
    userId: string;
  };

  /**
   * Emitted when a message is created.
   */
  'message.created': {
    guildId?: string;
    channelId: string;
    userId: string;
    content: string;
  };

  /**
   * Emitted when a reaction is added to a message.
   */
  'reaction.added': {
    guildId?: string;
    channelId: string;
    messageId: string;
    userId: string;
    emoji: string;
  };
}
