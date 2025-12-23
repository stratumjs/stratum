import type { Middleware } from './Middleware.js';
import type { ExecutionContext } from '../runtime/ExecutionContext.js';
import type { DispatchResult } from '../runtime/DispatchResult.js';

/**
 * Middleware pipeline.
 * Composes middleware in registration order and executes them around a terminal handler.
 */
export class MiddlewarePipeline {
  /**
   * Registered middleware in execution order
   */
  private readonly middleware: Middleware[];

  constructor(middleware: Middleware[]) {
    this.middleware = middleware;
  }

  /**
   * Run the pipeline with the given execution context.
   * 
   * @param ctx - Execution context
   * @param terminal - Terminal handler (command execution)
   * @returns DispatchResult indicating success or denial reason
   */
  async run(ctx: ExecutionContext, terminal: () => Promise<void>): Promise<DispatchResult> {
    let index = 0;

    const next = async (): Promise<DispatchResult> => {
      if (index < this.middleware.length) {
        const middleware = this.middleware[index++];
        const result = await middleware.handle(ctx, next);
        
        // If middleware returns a denial, short-circuit
        if (!result.ok) {
          return result;
        }
        
        // Continue to next middleware
        return next();
      } else {
        // All middleware passed, execute terminal handler
        await terminal();
        return { ok: true };
      }
    };

    return next();
  }
}
