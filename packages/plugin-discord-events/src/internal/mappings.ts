/**
 * Internal mappings from Discord runtime payloads to framework event payloads.
 * This module handles the conversion of Discord.js event data into framework-safe,
 * serializable payloads containing only primitive types.
 */

/**
 * Map guild member add event payload.
 */
export function mapGuildMemberAdd(payload: unknown): {
  guildId: string;
  userId: string;
} | null {
  try {
    const member = payload as { guild?: { id?: string }; user?: { id?: string }; id?: string };
    const guildId = member.guild?.id;
    const userId = member.user?.id ?? member.id;

    if (!guildId || !userId) {
      return null;
    }

    return {
      guildId,
      userId,
    };
  } catch (error) {
    console.error('Failed to map guildMemberAdd event:', error);
    return null;
  }
}

/**
 * Map guild member remove event payload.
 */
export function mapGuildMemberRemove(payload: unknown): {
  guildId: string;
  userId: string;
} | null {
  try {
    const member = payload as { guild?: { id?: string }; user?: { id?: string }; id?: string };
    const guildId = member.guild?.id;
    const userId = member.user?.id ?? member.id;

    if (!guildId || !userId) {
      return null;
    }

    return {
      guildId,
      userId,
    };
  } catch (error) {
    console.error('Failed to map guildMemberRemove event:', error);
    return null;
  }
}

/**
 * Map message create event payload.
 */
export function mapMessageCreate(payload: unknown): {
  guildId?: string;
  channelId: string;
  userId: string;
  content: string;
} | null {
  try {
    const message = payload as {
      guildId?: string | null;
      channelId?: string;
      author?: { id?: string };
      content?: string;
    };

    const channelId = message.channelId;
    const userId = message.author?.id;
    const content = message.content ?? '';

    if (!channelId || !userId) {
      return null;
    }

    return {
      guildId: message.guildId ?? undefined,
      channelId,
      userId,
      content,
    };
  } catch (error) {
    console.error('Failed to map messageCreate event:', error);
    return null;
  }
}

/**
 * Map reaction add event payload.
 */
export function mapReactionAdd(payload: unknown): {
  guildId?: string;
  channelId: string;
  messageId: string;
  userId: string;
  emoji: string;
} | null {
  try {
    const reaction = payload as {
      message?: {
        guildId?: string | null;
        channelId?: string;
        id?: string;
      };
      user?: { id?: string };
      emoji?: { name?: string; id?: string };
    };

    const message = reaction.message;
    const channelId = message?.channelId;
    const messageId = message?.id;
    const userId = reaction.user?.id;
    const emojiName = reaction.emoji?.name;
    const emojiId = reaction.emoji?.id;

    if (!channelId || !messageId || !userId) {
      return null;
    }

    // Use emoji name if available, otherwise use ID, otherwise fallback
    const emoji = emojiName ?? emojiId ?? 'unknown';

    return {
      guildId: message.guildId ?? undefined,
      channelId,
      messageId,
      userId,
      emoji,
    };
  } catch (error) {
    console.error('Failed to map reactionAdd event:', error);
    return null;
  }
}
