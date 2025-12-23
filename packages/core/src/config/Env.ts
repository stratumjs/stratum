/**
 * Environment variable source abstraction.
 * Allows testing and alternative sources without directly reading process.env.
 */
export interface EnvSource {
  /**
   * Get an environment variable value.
   * 
   * @param name - Environment variable name
   * @returns Value or undefined if not set
   */
  get(name: string): string | undefined;
}

/**
 * Process environment source.
 * Reads from process.env.
 * This is the only module that should directly access process.env.
 */
export class ProcessEnvSource implements EnvSource {
  get(name: string): string | undefined {
    return process.env[name];
  }
}
