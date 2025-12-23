import type { Runtime } from './Runtime.js';
import type { Application } from '../Application.js';
import type { CommandContext } from '../command/CommandContext.js';

/**
 * In-memory runtime for testing and development.
 * Provides a way to simulate command invocations without a real transport.
 */
export class InMemoryRuntime implements Runtime {
  /**
   * Application instance
   */
  private readonly app: Application;

  /**
   * Whether the runtime is currently running
   */
  private running = false;

  constructor(app: Application) {
    this.app = app;
  }

  /**
   * Start the runtime.
   * For in-memory runtime, this is a no-op but marks the runtime as started.
   */
  async start(): Promise<void> {
    this.running = true;
  }

  /**
   * Stop the runtime.
   */
  async stop(): Promise<void> {
    this.running = false;
  }

  /**
   * Check if the runtime is running.
   */
  isRunning(): boolean {
    return this.running;
  }

  /**
   * Invoke a command by name.
   * This method is specific to InMemoryRuntime and is not part of the Runtime interface.
   * Intended for tests and examples to simulate command invocations.
   * 
   * @throws Error if runtime is not running
   * @throws Error if command is not found
   */
  async invokeCommand(name: string, context: Omit<CommandContext, 'reply'>): Promise<void> {
    if (!this.running) {
      throw new Error('InMemoryRuntime: cannot invoke command, runtime is not running');
    }

    // Create full context with reply implementation
    const fullContext: CommandContext = {
      ...context,
      reply: async (message: string, options?: { ephemeral?: boolean }) => {
        const prefix = options?.ephemeral ? '[EPHEMERAL]' : '[PUBLIC]';
        console.log(`${prefix} Reply: ${message}`);
      },
    };

    // Use dispatcher instead of direct registry execution
    const dispatcher = this.app.getDispatcher();
    await dispatcher.dispatch(name, fullContext);
  }
}
