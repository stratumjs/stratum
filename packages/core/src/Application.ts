import type { ServiceProvider } from './provider/ServiceProvider.js';
import { Container } from './container/Container.js';
import type { Token } from './container/types.js';
import { CommandRegistry } from './commands/CommandRegistry.js';
import type { CommandManifestEntry } from './commands/CommandManifest.js';
import type { Runtime } from './runtime/Runtime.js';
import type { Middleware } from './middleware/Middleware.js';
import { MiddlewarePipeline } from './middleware/MiddlewarePipeline.js';
import { CommandDispatcher } from './runtime/CommandDispatcher.js';
import { EventBus } from './events/EventBus.js';
import { ConfigRepository } from './config/ConfigRepository.js';

/**
 * The application kernel.
 * Controls the lifecycle of service providers and manages the application state.
 */
export class Application {
  /**
   * Configuration repository (read-only, immutable)
   */
  public readonly config: ConfigRepository;

  /**
   * Dependency injection container
   */
  private readonly container: Container;

  /**
   * Command registry
   */
  private readonly commands: CommandRegistry;

  /**
   * Event bus
   */
  private readonly events: EventBus;

  /**
   * Runtime adapter
   */
  private runtime: Runtime | null = null;

  /**
   * Registered service providers
   */
  private readonly providers: ServiceProvider[] = [];

  /**
   * Global middleware tokens (registered during registration phase)
   */
  private readonly middlewareTokens: Token<Middleware>[] = [];

  /**
   * Middleware pipeline (built during boot phase)
   */
  private pipeline: MiddlewarePipeline | null = null;

  /**
   * Whether the application has been booted
   */
  private booted = false;

  /**
   * Whether the application runtime is started
   */
  private started = false;

  constructor(config: ConfigRepository) {
    this.config = config;
    this.container = new Container();
    this.commands = new CommandRegistry();
    this.commands.setContainer(this.container);
    this.events = new EventBus(this.container);

    // Bind ConfigRepository to container as singleton
    this.container.instance(ConfigRepository, config);
  }

  /**
   * Get the dependency injection container.
   * Providers use this during registration and boot phases.
   */
  getContainer(): Container {
    return this.container;
  }

  /**
   * Get the command registry.
   * Providers use this to register commands during registration phase.
   */
  getCommands(): CommandRegistry {
    return this.commands;
  }

  /**
   * Get the command manifest.
   * Returns a deployable representation of all registered commands.
   * Useful for CLI, dashboard, and MCP server integration.
   */
  getCommandManifest(): CommandManifestEntry[] {
    return this.commands.toManifest();
  }

  /**
   * Set the runtime adapter.
   * Must be called before start().
   */
  setRuntime(runtime: Runtime): void {
    this.runtime = runtime;
  }

  /**
   * Register global middleware.
   * Must be called during provider registration phase.
   * 
   * @param middleware - Middleware token(s) to register
   * @throws Error if called after registration phase
   */
  use(middleware: Token<Middleware> | Token<Middleware>[]): void {
    if (!this.container.isRegistering()) {
      throw new Error('Application: use() must be called during ServiceProvider.register() phase');
    }

    const tokens = Array.isArray(middleware) ? middleware : [middleware];
    this.middlewareTokens.push(...tokens);
  }

  /**
   * Register a service provider.
   * Providers are registered in order and their register() method is called immediately.
   * Side effects must not occur during registration.
   */
  register(provider: ServiceProvider): void {
    provider.setApplication(this);
    this.providers.push(provider);
    provider.register();
  }

  /**
   * Register multiple service providers.
   */
  registerProviders(providers: ServiceProvider[]): void {
    for (const provider of providers) {
      this.register(provider);
    }
  }

  /**
   * Boot the application.
   * Calls boot() on all registered providers in registration order.
   * This is where side effects are allowed to occur.
   */
  async boot(): Promise<void> {
    if (this.booted) {
      return;
    }

    // Allow container resolution now that registration is complete
    this.container.allowResolution();

    // Allow event bus to emit events
    this.events.allowEmitting();

    // Resolve and build middleware pipeline
    const middleware = this.middlewareTokens.map((token) => this.container.resolve(token));
    this.pipeline = new MiddlewarePipeline(middleware);

    for (const provider of this.providers) {
      await provider.boot();
    }

    this.booted = true;
  }

  /**
   * Get the middleware pipeline.
   * Only available after boot.
   */
  getPipeline(): MiddlewarePipeline {
    if (!this.pipeline) {
      throw new Error('Application: pipeline not available, must boot first');
    }
    return this.pipeline;
  }

  /**
   * Get the event bus.
   * Read-only access for providers to register listeners.
   */
  getEvents(): EventBus {
    return this.events;
  }

  /**
   * Get the command dispatcher.
   * Creates a new dispatcher instance using the current pipeline.
   */
  getDispatcher(): CommandDispatcher {
    if (!this.booted) {
      throw new Error('Application: must boot before getting dispatcher');
    }
    return new CommandDispatcher(this.container, this.commands, this.getPipeline(), this.events);
  }

  /**
   * Check if the application has been booted
   */
  isBooted(): boolean {
    return this.booted;
  }

  /**
   * Start the application runtime.
   * Begins listening for transport events.
   * 
   * @throws Error if no runtime is set
   * @throws Error if application has not been booted
   */
  async start(): Promise<void> {
    if (!this.booted) {
      throw new Error('Application: must boot before starting runtime');
    }

    if (!this.runtime) {
      throw new Error('Application: no runtime set, call setRuntime() first');
    }

    if (this.started) {
      return;
    }

    await this.runtime.start();
    this.started = true;
  }

  /**
   * Stop the application runtime.
   * Stops listening for transport events and performs cleanup.
   */
  async stop(): Promise<void> {
    if (!this.started || !this.runtime) {
      return;
    }

    const runtimeName = this.runtime.constructor.name;
    await this.runtime.stop();
    this.started = false;

    // Emit runtime stopped event
    await this.events.emit('runtime.stopped', { runtime: runtimeName });
  }

  /**
   * Check if the application runtime is started
   */
  isStarted(): boolean {
    return this.started;
  }
}
