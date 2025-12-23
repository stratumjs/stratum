import type { CommandContext } from '../command/CommandContext.js';
import type { CommandDefinition } from '../commands/CommandDefinition.js';

/**
 * Execution context passed through the middleware pipeline.
 * Contains both the command definition and the runtime command context.
 */
export interface ExecutionContext {
  /**
   * The command definition being executed
   */
  command: CommandDefinition;

  /**
   * The runtime command context
   */
  ctx: CommandContext;
}
