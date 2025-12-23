import type { ExecutionContext } from '../runtime/ExecutionContext.js';
import type { DispatchResult } from '../runtime/DispatchResult.js';

/**
 * Next function in the middleware chain.
 * Call to proceed to the next middleware or terminal handler.
 * Returns a DispatchResult to signal success or denial.
 */
export type Next = () => Promise<DispatchResult>;

/**
 * Middleware interface.
 * Middleware can intercept, modify, or block command execution.
 */
export interface Middleware {
  /**
   * Handle the execution context.
   * 
   * @param ctx - Execution context containing command definition and command context
   * @param next - Call to proceed to next middleware or terminal handler
   * @returns DispatchResult indicating success or denial reason
   */
  handle(ctx: ExecutionContext, next: Next): Promise<DispatchResult>;
}
