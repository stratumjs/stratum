import { resolve, dirname } from 'node:path';
import type { Application } from '@stratumjs/core';
import { createApplication } from '@stratumjs/core';
import { DiscordCommandDeployer } from '@stratumjs/discord';
import { validateConfig, CliDeployConfigSchema } from '@stratumjs/core';

/**
 * Deploy command implementation.
 * Loads application, boots it, validates config, and deploys commands to Discord.
 */
export async function deployCommand(appEntryPath: string): Promise<void> {
  // Resolve app entry path
  const resolvedPath = resolve(process.cwd(), appEntryPath);
  const appDir = dirname(resolvedPath);

  // Change to app directory to ensure relative imports work
  const originalCwd = process.cwd();
  process.chdir(appDir);

  try {
    // Dynamically import the app entry file
    const appModule = await import(`file://${resolvedPath}`);
    
    // Find Application instance or create it
    let app: Application;
    if (typeof appModule.createApp === 'function') {
      app = appModule.createApp();
    } else if (appModule.app && appModule.app instanceof appModule.Application) {
      app = appModule.app;
    } else if (appModule.default && appModule.default instanceof appModule.Application) {
      app = appModule.default;
    } else {
      // Fallback: create application using factory
      app = createApplication();
    }

    // Boot the application (but don't start runtime)
    if (!app.isBooted()) {
      await app.boot();
    }

    // Validate configuration for deployment
    validateConfig(app.config, CliDeployConfigSchema, 'CLI deployment');

    // Get command manifest
    const manifest = app.getCommandManifest();
    if (manifest.length === 0) {
      console.log('No commands to deploy');
      return;
    }

    // Create deployer and deploy
    const deployer = new DiscordCommandDeployer(app.config);
    await deployer.deploy(manifest);

    console.log('Deployment complete!');
  } finally {
    // Restore original working directory
    process.chdir(originalCwd);
  }
}
