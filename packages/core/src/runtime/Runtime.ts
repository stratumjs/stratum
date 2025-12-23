/**
 * Runtime adapter interface.
 * Represents a transport boundary that translates transport events into framework invocations.
 */
export interface Runtime {
  /**
   * Start the runtime.
   * Begins listening for transport events.
   */
  start(): Promise<void>;

  /**
   * Stop the runtime.
   * Stops listening for transport events and performs cleanup.
   */
  stop(): Promise<void>;
}
