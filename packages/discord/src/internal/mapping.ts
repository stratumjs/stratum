import type { CommandContext } from '@stratumjs/core';

/**
 * Internal mapping utilities.
 * Converts Discord.js interactions to framework CommandContext.
 * These functions are internal to the Discord package and never expose Discord types.
 */

/**
 * Map Discord interaction to framework CommandContext.
 * This is an internal implementation detail - no Discord types cross package boundaries.
 */
export function mapInteractionToContext(
  interaction: {
    commandName: string;
    user: { id: string };
    guildId: string | null;
    member?: { roles?: { cache?: Map<string, unknown> } };
    replied: boolean;
    deferred: boolean;
    reply: (options: { content: string; ephemeral?: boolean }) => Promise<unknown>;
    followUp: (options: { content: string; ephemeral?: boolean }) => Promise<unknown>;
  },
  ownerIds?: string[],
): CommandContext {
  // Extract role IDs from member if available
  const roles: string[] | undefined = interaction.member?.roles?.cache
    ? Array.from(interaction.member.roles.cache.keys())
    : undefined;

  // Check if user is owner
  const isOwner = ownerIds ? ownerIds.includes(interaction.user.id) : undefined;

  return {
    commandName: interaction.commandName,
    args: [], // Slash command options would be mapped here in a full implementation
    userId: interaction.user.id,
    guildId: interaction.guildId ?? undefined,
    roles,
    isOwner,
    reply: async (message: string, options?: { ephemeral?: boolean }) => {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: message,
          ephemeral: options?.ephemeral ?? false,
        });
      } else {
        await interaction.reply({
          content: message,
          ephemeral: options?.ephemeral ?? false,
        });
      }
    },
  };
}
