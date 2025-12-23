/**
 * Logger Plugin
 * 
 * Provides structured logging for framework events and reusable LoggerService.
 */
import { LoggerProvider } from './LoggerProvider.js';
import type { Plugin } from '@stratumjs/core';

/**
 * Logger plugin definition.
 */
export const LoggerPlugin: Plugin = {
  name: '@stratumjs/plugin-logger',
  providers: [LoggerProvider],
  config: {
    plugins: {
      logger: {
        enabled: true,
        level: 'info',
        include: {
          runtime: true,
          commands: true,
          permissions: true,
          rateLimit: true,
          discordEvents: false,
        },
      },
    },
  },
};

export { LoggerProvider, LoggerServiceToken } from './LoggerProvider.js';
export { LoggerService } from './LoggerService.js';
export type { LogLevel, LogEntry } from './types.js';
export type { LogFormatter } from './LogFormatter.js';
