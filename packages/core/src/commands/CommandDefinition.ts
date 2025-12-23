import type { Token } from '../container/types.js';
import type { Command } from '../command/Command.js';
import type { CommandMetadata } from './CommandMetadata.js';

/**
 * Definition of a command registered in the framework.
 * Commands are framework artifacts, not transport-specific.
 */
export interface CommandDefinition {
  /**
   * Unique command name
   */
  name: string;

  /**
   * Human-readable description of what the command does
   */
  description: string;

  /**
   * Token used to resolve a Command instance from the DI container
   */
  handler: Token<Command>;

  /**
   * Optional metadata for permissions and rate limiting
   */
  metadata?: CommandMetadata;
}
