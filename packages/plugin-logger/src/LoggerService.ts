import type { LogLevel, LogEntry } from './types.js';
import type { LogFormatter } from './LogFormatter.js';
import { ConsoleLogFormatter } from './LogFormatter.js';
import { safeContext } from './utils.js';

/**
 * Log level priority mapping.
 * Lower numbers = higher priority.
 */
const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/**
 * Reusable logging service.
 * Can be injected into commands, middleware, and other plugins.
 */
export class LoggerService {
  private readonly level: LogLevel;
  private readonly appName?: string;
  private readonly formatter: LogFormatter;
  private readonly minPriority: number;

  constructor(options: {
    level: LogLevel;
    appName?: string;
    formatter?: LogFormatter;
  }) {
    this.level = options.level;
    this.appName = options.appName;
    this.formatter = options.formatter ?? new ConsoleLogFormatter();
    this.minPriority = LOG_LEVEL_PRIORITY[this.level];
  }

  /**
   * Log a debug message.
   */
  debug(message: string, context?: Record<string, unknown>): void {
    this.log('debug', message, context);
  }

  /**
   * Log an info message.
   */
  info(message: string, context?: Record<string, unknown>): void {
    this.log('info', message, context);
  }

  /**
   * Log a warning message.
   */
  warn(message: string, context?: Record<string, unknown>): void {
    this.log('warn', message, context);
  }

  /**
   * Log an error message.
   */
  error(message: string, context?: Record<string, unknown>): void {
    this.log('error', message, context);
  }

  /**
   * Internal logging method.
   * All public methods delegate to this.
   */
  private log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    // Check if this log level should be output
    const levelPriority = LOG_LEVEL_PRIORITY[level];
    if (levelPriority < this.minPriority) {
      return; // Below configured level, ignore
    }

    // Create log entry
    const entry: LogEntry = {
      level,
      message,
      timestamp: Date.now(),
      context: context ? safeContext(context) : undefined,
    };

    // Format and output
    const formatted = this.formatter.format(entry, this.appName);

    // Route to appropriate console method
    switch (level) {
      case 'debug':
      case 'info':
        console.log(formatted);
        break;
      case 'warn':
        console.warn(formatted);
        break;
      case 'error':
        console.error(formatted);
        break;
    }
  }
}
