import { Application } from '../Application.js';
import { loadConfig, type LoadConfigOptions } from './loadConfig.js';
import { ProcessEnvSource } from './Env.js';
import type { ConfigValue } from './ConfigTypes.js';

/**
 * Options for creating an application.
 */
export interface CreateApplicationOptions {
  /**
   * Default configuration layer
   */
  defaults?: Record<string, ConfigValue>;

  /**
   * Application configuration layer
   */
  appLayer?: Record<string, ConfigValue>;

  /**
   * Plugin configuration layers (in registration order)
   */
  pluginLayers?: Array<Record<string, ConfigValue>>;

  /**
   * Environment source (defaults to ProcessEnvSource)
   */
  env?: import('./Env.js').EnvSource;
}

/**
 * Create an application instance with layered configuration.
 * 
 * @param options - Configuration options
 * @returns Application instance (not booted)
 */
export function createApplication(options: CreateApplicationOptions = {}): Application {
  const env = options.env ?? new ProcessEnvSource();

  const config = loadConfig({
    env,
    defaults: options.defaults,
    appLayer: options.appLayer,
    pluginLayers: options.pluginLayers,
  });

  return new Application(config);
}
