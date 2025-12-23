/**
 * Canonical framework event map.
 * Defines all framework events and their payloads.
 * All payloads must be serializable (no functions, no Discord.js objects).
 */
export interface EventMap {
  /**
   * Emitted when a runtime starts.
   */
  'runtime.started': { runtime: string };

  /**
   * Emitted when a runtime stops.
   */
  'runtime.stopped': { runtime: string };

  /**
   * Emitted when a command is received (before lookup).
   */
  'command.received': { name: string; userId: string; guildId?: string };

  /**
   * Emitted when a command executes successfully.
   */
  'command.executed': { name: string; durationMs: number; userId: string; guildId?: string };

  /**
   * Emitted when a command execution fails with an error.
   */
  'command.failed': { name: string; error: unknown; userId: string; guildId?: string };

  /**
   * Emitted when a command is denied due to permissions.
   */
  'command.denied': { name: string; reason: 'permissions'; userId: string; guildId?: string };

  /**
   * Emitted when a command is rate limited.
   */
  'command.rate_limited': { name: string; retryAfterMs: number; userId: string; guildId?: string };
}
