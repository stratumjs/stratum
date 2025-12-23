/**
 * Environment type.
 */
export type Environment = 'development' | 'production' | 'test';

/**
 * Configuration value type.
 * Supports nested objects and arrays.
 */
export type ConfigValue =
  | string
  | number
  | boolean
  | null
  | ConfigValue[]
  | { [key: string]: ConfigValue };
