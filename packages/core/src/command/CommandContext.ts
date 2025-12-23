/**
 * Context provided to commands during execution.
 * Framework abstraction - no Discord types exposed.
 */
export interface CommandContext {
  /**
   * Command name that triggered this execution
   */
  commandName: string;

  /**
   * Raw arguments provided to the command
   */
  args: string[];

  /**
   * User ID of the user who invoked the command
   */
  userId: string;

  /**
   * Guild ID where the command was invoked (if in a guild)
   */
  guildId?: string;

  /**
   * Role IDs or names associated with the user.
   * Runtime-defined but consistent within a runtime.
   * Discord runtime should populate with role IDs.
   */
  roles?: string[];

  /**
   * Whether the user is the bot owner.
   * Optional shortcut for owner checks.
   * Set by runtime if owner IDs are configured.
   */
  isOwner?: boolean;

  /**
   * Reply to the command invocation.
   * Transport-agnostic abstraction for sending responses.
   * 
   * @param message - The message to send
   * @param options - Optional reply options
   */
  reply: (message: string, options?: { ephemeral?: boolean }) => Promise<void>;
}
