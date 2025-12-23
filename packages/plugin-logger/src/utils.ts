import type { LogEntry } from './types.js';

/**
 * Convert an unknown value to a safe, serializable context object.
 * Drops functions, undefined values, and replaces non-serializable values.
 * 
 * @param obj - Object to sanitize
 * @returns Safe, serializable context object
 */
export function safeContext(obj: unknown): Record<string, unknown> {
  if (obj === null || typeof obj !== 'object') {
    return {};
  }

  if (Array.isArray(obj)) {
    // Arrays become objects with numeric keys
    const result: Record<string, unknown> = {};
    for (let i = 0; i < obj.length; i++) {
      const value = obj[i];
      if (value !== undefined && typeof value !== 'function') {
        result[String(i)] = safeValue(value);
      }
    }
    return result;
  }

  const result: Record<string, unknown> = {};
  const record = obj as Record<string, unknown>;

  for (const key in record) {
    if (Object.prototype.hasOwnProperty.call(record, key)) {
      const value = record[key];
      
      // Skip undefined and functions
      if (value === undefined || typeof value === 'function') {
        continue;
      }

      result[key] = safeValue(value);
    }
  }

  return result;
}

/**
 * Convert a value to a safe, serializable representation.
 */
function safeValue(value: unknown): unknown {
  // Primitives are safe
  if (value === null || typeof value !== 'object') {
    return value;
  }

  // Check if it's an Error
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
  }

  // Check if it's a Date
  if (value instanceof Date) {
    return value.toISOString();
  }

  // For other objects, try to serialize
  try {
    // Test if it's JSON-serializable
    JSON.stringify(value);
    return value;
  } catch {
    // Not serializable, replace with placeholder
    return `[${typeof value}]`;
  }
}

/**
 * Extract safe error information from an unknown error value.
 * 
 * @param error - Error value (may be Error, string, or unknown)
 * @returns Safe error context
 */
export function safeError(error: unknown): { name?: string; message: string } {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
    };
  }

  if (typeof error === 'string') {
    return { message: error };
  }

  return { message: String(error) };
}
