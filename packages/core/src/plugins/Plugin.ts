import type { ServiceProvider } from '../provider/ServiceProvider.js';
import type { ConfigValue } from '../config/ConfigTypes.js';

/**
 * Plugin interface.
 * A plugin is a package that exports a Plugin object with providers.
 * Plugins are registered by importing their providers and adding them to the application.
 */
export interface Plugin {
  /**
   * Plugin name (for identification)
   */
  name: string;

  /**
   * Service providers provided by this plugin.
   * These will be registered with the application.
   */
  providers: Array<new (...args: never[]) => ServiceProvider>;

  /**
   * Optional configuration defaults for this plugin.
   * Should be namespaced under plugins.{pluginName}.*
   * Example: plugins.logger.enabled: true
   */
  config?: Record<string, ConfigValue>;
}
