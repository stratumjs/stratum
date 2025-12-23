/**
 * Logging plugin types.
 */

/**
 * Supported log levels.
 * Ordered from most verbose (debug) to least verbose (error).
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Log entry structure.
 * All fields must be serializable.
 */
export interface LogEntry {
  /**
   * Log level
   */
  level: LogLevel;

  /**
   * Log message
   */
  message: string;

  /**
   * Timestamp in milliseconds since epoch
   */
  timestamp: number;

  /**
   * Optional structured context
   * Must be serializable (no functions, no Discord.js objects)
   */
  context?: Record<string, unknown>;
}
