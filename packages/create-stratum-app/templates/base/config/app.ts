import type { ConfigValue } from '@stratumjs/core';

/**
 * Application configuration.
 */
export const appConfig: Record<string, ConfigValue> = {
  app: {
    name: '__APP_NAME__',
    env: process.env.NODE_ENV || 'development',
  },
};
