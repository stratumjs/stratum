import type { ConfigValue } from './ConfigTypes.js';

/**
 * Immutable configuration repository.
 * Provides typed access to configuration values via dot-notation paths.
 */
export class ConfigRepository {
  /**
   * Internal frozen configuration data
   */
  private readonly data: Readonly<Record<string, ConfigValue>>;

  constructor(data: Record<string, ConfigValue>) {
    // Deep freeze to prevent mutation
    this.data = this.deepFreeze(JSON.parse(JSON.stringify(data)));
  }

  /**
   * Get a configuration value by path.
   * 
   * @param path - Dot-notation path (e.g., 'discord.token', 'app.env')
   * @param fallback - Optional fallback value if path not found
   * @returns The configuration value or fallback
   * @throws Error if path not found and no fallback provided
   */
  get<T = ConfigValue>(path: string, fallback?: T): T {
    const keys = path.split('.');
    let current: ConfigValue = this.data;

    for (const key of keys) {
      if (current === null || typeof current !== 'object' || Array.isArray(current)) {
        if (fallback !== undefined) {
          return fallback;
        }
        throw new Error(`Config path not found: ${path}`);
      }

      const record = current as Record<string, ConfigValue>;
      if (!(key in record)) {
        if (fallback !== undefined) {
          return fallback;
        }
        throw new Error(`Config path not found: ${path}`);
      }

      current = record[key];
    }

    return current as T;
  }

  /**
   * Get all configuration data.
   * Returns a deep-cloned copy to prevent mutation.
   * Internal use only.
   */
  _all(): Record<string, ConfigValue> {
    return JSON.parse(JSON.stringify(this.data));
  }

  /**
   * Deep freeze an object to prevent mutation.
   */
  private deepFreeze<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.deepFreeze(item)) as unknown as T;
    }

    const frozen = { ...obj };
    Object.keys(frozen).forEach((key) => {
      const value = (frozen as Record<string, ConfigValue>)[key];
      if (value !== null && typeof value === 'object') {
        (frozen as Record<string, ConfigValue>)[key] = this.deepFreeze(value);
      }
    });

    return Object.freeze(frozen) as T;
  }
}
