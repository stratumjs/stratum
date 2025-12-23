import { DiscordRuntime } from '@stratumjs/discord';
import { validateConfig, RuntimeConfigSchema } from '@stratumjs/core';
import { bootstrap } from './bootstrap.js';

/**
 * Application entry point.
 * Boots the application and starts the Discord runtime.
 */
async function main() {
  console.log('Starting __APP_NAME__...');

  // Bootstrap the application
  const app = bootstrap();

  // Boot the application (register providers, resolve services)
  await app.boot();

  // Validate runtime configuration
  validateConfig(app.config, RuntimeConfigSchema, 'Discord runtime');

  // Set Discord runtime
  app.setRuntime(new DiscordRuntime(app));

  // Start the runtime (connects to Discord)
  await app.start();

  console.log('Bot is running! Press Ctrl+C to stop.');

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\nShutting down...');
    await app.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\nShutting down...');
    await app.stop();
    process.exit(0);
  });
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
