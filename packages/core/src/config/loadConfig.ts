import type { EnvSource } from './Env.js';
import type { ConfigValue } from './ConfigTypes.js';
import { ConfigBuilder } from './ConfigBuilder.js';
import { ConfigRepository } from './ConfigRepository.js';

/**
 * Options for loading configuration.
 */
export interface LoadConfigOptions {
  /**
   * Environment variable source
   */
  env: EnvSource;

  /**
   * Default configuration layer (lowest precedence)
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
}

/**
 * Load configuration with layered precedence.
 * 
 * Precedence (lowest to highest):
 * 1. defaults
 * 2. pluginLayers (in order)
 * 3. appLayer
 * 4. env overrides
 * 
 * @param opts - Configuration loading options
 * @returns Immutable configuration repository
 */
export function loadConfig(opts: LoadConfigOptions): ConfigRepository {
  const builder = new ConfigBuilder();

  // Layer 1: Defaults
  if (opts.defaults) {
    builder.addLayer(opts.defaults);
  }

  // Layer 2: Plugin layers (in registration order)
  if (opts.pluginLayers) {
    for (const layer of opts.pluginLayers) {
      builder.addLayer(layer);
    }
  }

  // Layer 3: Application layer
  if (opts.appLayer) {
    builder.addLayer(opts.appLayer);
  }

  // Layer 4: Environment overrides (highest precedence)
  const envLayer = buildEnvLayer(opts.env);
  builder.addLayer(envLayer);

  return builder.build();
}

/**
 * Build configuration layer from environment variables.
 */
function buildEnvLayer(env: EnvSource): Record<string, ConfigValue> {
  const layer: Record<string, ConfigValue> = {};

  // App configuration
  const appName = env.get('APP_NAME');
  const appEnv = env.get('APP_ENV');
  if (appName || appEnv) {
    layer.app = {};
    if (appName) {
      (layer.app as Record<string, ConfigValue>).name = appName;
    }
    if (appEnv) {
      (layer.app as Record<string, ConfigValue>).env = appEnv;
    }
  }

  // Discord configuration
  const discordToken = env.get('DISCORD_TOKEN');
  const discordAppId = env.get('DISCORD_APPLICATION_ID');
  const discordGuildId = env.get('DISCORD_GUILD_ID');
  const discordOwnerIds = env.get('DISCORD_OWNER_IDS');

  if (discordToken || discordAppId || discordGuildId || discordOwnerIds) {
    layer.discord = {};
    const discord = layer.discord as Record<string, ConfigValue>;

    if (discordToken) {
      discord.token = discordToken;
    }
    if (discordAppId) {
      discord.applicationId = discordAppId;
    }
    if (discordGuildId) {
      discord.guildId = discordGuildId;
    }
    if (discordOwnerIds) {
      // Parse comma-separated list
      discord.ownerIds = discordOwnerIds.split(',').map((id) => id.trim()).filter(Boolean);
    }
  }

  return layer;
}
