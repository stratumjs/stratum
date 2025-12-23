import type { Container } from '../container/Container.js';
import type { CommandRegistry } from '../commands/CommandRegistry.js';
import type { CommandContext } from '../command/CommandContext.js';
import type { MiddlewarePipeline } from '../middleware/MiddlewarePipeline.js';
import type { ExecutionContext } from './ExecutionContext.js';
import type { DispatchResult } from './DispatchResult.js';
import type { EventBus } from '../events/EventBus.js';

/**
 * Central command dispatcher.
 * Handles command lookup, middleware pipeline execution, error handling, and event emission.
 */
export class CommandDispatcher {
  constructor(
    private readonly container: Container,
    private readonly registry: CommandRegistry,
    private readonly pipeline: MiddlewarePipeline,
    private readonly events: EventBus,
  ) {}

  /**
   * Dispatch a command execution.
   * 
   * @param commandName - Name of the command to execute
   * @param ctx - Command context from the runtime
   */
  async dispatch(commandName: string, ctx: CommandContext): Promise<void> {
    const startTime = Date.now();

    // Emit command received event
    await this.events.emit('command.received', {
      name: commandName,
      userId: ctx.userId,
      guildId: ctx.guildId,
    });

    // Look up command definition
    const definition = this.registry.get(commandName);
    if (!definition) {
      await ctx.reply('This command is not available.', { ephemeral: true });
      return;
    }

    try {
      // Create execution context
      const execCtx: ExecutionContext = {
        command: definition,
        ctx,
      };

      // Run middleware pipeline with terminal handler
      const result: DispatchResult = await this.pipeline.run(execCtx, async () => {
        // Terminal handler: resolve and execute command
        const command = this.container.resolve(definition.handler);
        await command.execute(ctx);
      });

      const durationMs = Date.now() - startTime;

      // Handle dispatch result
      if (!result.ok) {
        if (result.kind === 'denied') {
          await this.events.emit('command.denied', {
            name: commandName,
            reason: result.reason,
            userId: ctx.userId,
            guildId: ctx.guildId,
          });
        } else if (result.kind === 'rate_limited') {
          await this.events.emit('command.rate_limited', {
            name: commandName,
            retryAfterMs: result.retryAfterMs,
            userId: ctx.userId,
            guildId: ctx.guildId,
          });
        }
        return;
      }

      // Command executed successfully
      await this.events.emit('command.executed', {
        name: commandName,
        durationMs,
        userId: ctx.userId,
        guildId: ctx.guildId,
      });
    } catch (error) {
      // Catch errors at dispatcher boundary
      const durationMs = Date.now() - startTime;
      console.error(`Error executing command ${commandName}:`, error);
      
      // Emit failed event
      await this.events.emit('command.failed', {
        name: commandName,
        error,
        userId: ctx.userId,
        guildId: ctx.guildId,
      });

      try {
        await ctx.reply('An error occurred while executing this command.', { ephemeral: true });
      } catch (replyError) {
        console.error('Failed to send error reply:', replyError);
      }
    }
  }
}
