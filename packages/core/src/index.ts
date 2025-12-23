/**
 * StratumJS Framework - Public API
 * 
 * This is the only public entry point for the framework.
 * All framework functionality is accessed through these exports.
 */

// Application kernel
export { Application } from './Application.js';
export { createApplication, type CreateApplicationOptions } from './config/ApplicationFactory.js';

// Service providers
export { ServiceProvider } from './provider/ServiceProvider.js';

// Commands
export { Command } from './command/Command.js';
export type { CommandContext } from './command/CommandContext.js';

// Dependency Injection
export { Container } from './container/Container.js';
export type { Token, Factory } from './container/types.js';

// Command Registry
export { CommandRegistry } from './commands/CommandRegistry.js';
export type { CommandDefinition } from './commands/CommandDefinition.js';
export type { CommandManifestEntry } from './commands/CommandManifest.js';

// Runtime
export type { Runtime } from './runtime/Runtime.js';
export { InMemoryRuntime } from './runtime/InMemoryRuntime.js';
export { CommandDispatcher } from './runtime/CommandDispatcher.js';
export type { ExecutionContext } from './runtime/ExecutionContext.js';

// Middleware
export type { Middleware, Next } from './middleware/Middleware.js';
export { MiddlewarePipeline } from './middleware/MiddlewarePipeline.js';

// Security
export { Permissions } from './security/Permissions.js';
export type { PermissionRequirement } from './security/Permissions.js';
export { PermissionsGuardMiddleware } from './security/PermissionsGuardMiddleware.js';

// Rate Limiting
export type { RateLimitPolicy } from './rate-limit/RateLimitPolicy.js';
export { RateLimits } from './rate-limit/RateLimits.js';
export type { RateLimiter } from './rate-limit/RateLimiter.js';
export { InMemoryRateLimiter } from './rate-limit/InMemoryRateLimiter.js';
export { RateLimitMiddleware } from './rate-limit/RateLimitMiddleware.js';

// Command Metadata
export type { CommandMetadata } from './commands/CommandMetadata.js';

// Events
export type { EventMap } from './events/EventMap.js';
export type { EventName, Listener } from './events/Listener.js';
export { EventBus } from './events/EventBus.js';

// Plugins
export type { Plugin } from './plugins/Plugin.js';

// Configuration
export { ConfigRepository } from './config/ConfigRepository.js';
export { ConfigBuilder } from './config/ConfigBuilder.js';
export { loadConfig, type LoadConfigOptions } from './config/loadConfig.js';
export { validateConfig } from './config/validateConfig.js';
export { ProcessEnvSource, type EnvSource } from './config/Env.js';
export { RuntimeConfigSchema, CliDeployConfigSchema } from './config/Profiles.js';
export { AppSchema, type AppConfigShape } from './config/Schema.js';
export { redactSecrets, isSecretPath } from './config/Secrets.js';
export type { ConfigValue, Environment } from './config/ConfigTypes.js';
