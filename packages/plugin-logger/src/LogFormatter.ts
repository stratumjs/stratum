import type { LogEntry } from './types.js';

/**
 * Log formatter interface.
 * Allows for different formatting strategies.
 */
export interface LogFormatter {
  /**
   * Format a log entry for output.
   * 
   * @param entry - Log entry to format
   * @param appName - Optional application name
   * @returns Formatted log string
   */
  format(entry: LogEntry, appName?: string): string;
}

/**
 * Default console log formatter.
 * Outputs: [timestamp] [level] [appName] message { context }
 */
export class ConsoleLogFormatter implements LogFormatter {
  format(entry: LogEntry, appName?: string): string {
    const timestamp = new Date(entry.timestamp).toISOString();
    const level = entry.level.toUpperCase().padEnd(5);
    const appPrefix = appName ? `[${appName}]` : '';
    const contextStr = entry.context ? ` ${JSON.stringify(entry.context)}` : '';

    return `[${timestamp}] [${level}] ${appPrefix} ${entry.message}${contextStr}`;
  }
}
