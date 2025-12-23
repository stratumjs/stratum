import { createApplication } from '@stratumjs/core';
import { AppServiceProvider } from './providers/AppServiceProvider.js';
import { CommandServiceProvider } from './providers/CommandServiceProvider.js';
import { EventServiceProvider } from './providers/EventServiceProvider.js';
import { MiddlewareServiceProvider } from './providers/MiddlewareServiceProvider.js';
import { appConfig, discordConfig, pluginsConfig } from '../config/index.js';

/**
 * Bootstrap the StratumJS application.
 * This function creates and configures the application instance.
 */
export function bootstrap() {
  // Create application with configuration layers
  const app = createApplication({
    appLayer: {
      ...appConfig,
      ...discordConfig,
      ...pluginsConfig,
    },
    pluginLayers: [],
  });

  // Register service providers
  app.register(new AppServiceProvider());
  app.register(new CommandServiceProvider());
  app.register(new EventServiceProvider());
  app.register(new MiddlewareServiceProvider());

  return app;
}
