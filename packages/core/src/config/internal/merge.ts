import type { ConfigValue } from '../ConfigTypes.js';

/**
 * Deep merge two configuration objects.
 * Later values override earlier values.
 * Arrays are replaced, not merged.
 */
export function deepMerge(
  target: Record<string, ConfigValue>,
  source: Record<string, ConfigValue>,
): Record<string, ConfigValue> {
  const result: Record<string, ConfigValue> = { ...target };

  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const sourceValue = source[key];
      const targetValue = result[key];

      if (
        sourceValue !== null &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue !== null &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        // Both are objects: deep merge
        result[key] = deepMerge(
          targetValue as Record<string, ConfigValue>,
          sourceValue as Record<string, ConfigValue>,
        );
      } else {
        // Replace with source value (arrays and primitives are replaced)
        result[key] = sourceValue;
      }
    }
  }

  return result;
}
