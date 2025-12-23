import type { ConfigValue } from './ConfigTypes.js';

/**
 * Secret path prefixes.
 * Any path matching these prefixes is considered a secret.
 */
const SECRET_PATH_PREFIXES = ['discord.token', 'secrets.'];

/**
 * Check if a configuration path is a secret.
 * 
 * @param path - Configuration path to check
 * @returns True if the path is a secret
 */
export function isSecretPath(path: string): boolean {
  return SECRET_PATH_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix + '.'));
}

/**
 * Redact secrets from a configuration object.
 * Replaces secret values with '[REDACTED]'.
 * 
 * @param obj - Object to redact
 * @returns Deep-cloned object with secrets redacted
 */
export function redactSecrets(obj: unknown): unknown {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => redactSecrets(item));
  }

  const redacted: Record<string, unknown> = {};
  const record = obj as Record<string, unknown>;

  for (const key in record) {
    if (Object.prototype.hasOwnProperty.call(record, key)) {
      const value = record[key];
      const path = key;

      // Check if this key or any nested path would be a secret
      if (isSecretPath(path)) {
        redacted[key] = '[REDACTED]';
      } else if (value !== null && typeof value === 'object') {
        // Recursively redact nested objects
        redacted[key] = redactSecrets(value);
      } else {
        redacted[key] = value;
      }
    }
  }

  return redacted;
}
