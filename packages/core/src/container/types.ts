/**
 * Token types supported by the container.
 * Tokens identify services in the container.
 */
export type Token<T = unknown> = string | symbol | (new (...args: never[]) => T);

/**
 * Factory function that creates an instance of T.
 * Used for both transient and singleton bindings.
 */
export type Factory<T> = () => T;
