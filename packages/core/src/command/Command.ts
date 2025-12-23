import type { CommandContext } from './CommandContext.js';

/**
 * Base class for all commands.
 * Commands are framework abstractions with no Discord-specific assumptions.
 */
export abstract class Command {
  /**
   * The name of the command.
   * Must be unique within the application.
   */
  abstract readonly name: string;

  /**
   * Optional description of what the command does.
   */
  description?: string;

  /**
   * Execute the command with the provided context.
   * This is called by the framework when the command is invoked.
   */
  abstract execute(context: CommandContext): Promise<void> | void;
}
