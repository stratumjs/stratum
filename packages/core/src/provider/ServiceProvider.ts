import type { Application } from '../Application.js';
import type { Container } from '../container/Container.js';
import type { Token } from '../container/types.js';
import type { CommandDefinition } from '../commands/CommandDefinition.js';
import type { CommandRegistry } from '../commands/CommandRegistry.js';
import type { Command } from '../command/Command.js';
import type { CommandMetadata } from '../commands/CommandMetadata.js';
import type { Middleware } from '../middleware/Middleware.js';
import type { EventName, Listener } from '../events/Listener.js';

/**
 * Abstract base class for service providers.
 * Enforces strict lifecycle separation: register() for binding, boot() for side effects.
 */
export abstract class ServiceProvider {
  /**
   * The application instance this provider is registered with.
   * Set by the framework during registration.
   */
  protected app!: Application;

  /**
   * Get the dependency injection container.
   * Convenience method for accessing the container from providers.
   */
  protected get container(): Container {
    return this.app.getContainer();
  }

  /**
   * Get the command registry.
   * Convenience method for accessing the registry from providers.
   */
  protected get commandRegistry(): CommandRegistry {
    return this.app.getCommands();
  }

  /**
   * Register multiple command definitions.
   * Convenience method for registering commands during the register() phase.
   * 
   * @throws Error if called outside of registration phase
   */
  protected commands(definitions: CommandDefinition[]): void {
    if (!this.container.isRegistering()) {
      throw new Error('ServiceProvider: commands() must be called during register() phase');
    }

    for (const definition of definitions) {
      this.app.getCommands().register(definition);
    }
  }

  /**
   * Register global middleware.
   * Convenience method for registering middleware during the register() phase.
   * 
   * @param tokens - Middleware token(s) to register
   * @throws Error if called outside of registration phase
   */
  protected middleware(tokens: Token<Middleware> | Token<Middleware>[]): void {
    if (!this.container.isRegistering()) {
      throw new Error('ServiceProvider: middleware() must be called during register() phase');
    }

    this.app.use(tokens);
  }

  /**
   * Register an event listener.
   * Convenience method for registering listeners during the register() phase.
   * 
   * @param event - Event name to listen to
   * @param listener - Listener token to register
   * @throws Error if called outside of registration phase
   */
  protected listen<E extends EventName>(event: E, listener: Token<Listener<E>>): void {
    if (!this.container.isRegistering()) {
      throw new Error('ServiceProvider: listen() must be called during register() phase');
    }

    this.app.getEvents().listen(event, listener);
  }

  /**
   * Set the application instance.
   * Called by the framework during provider registration.
   */
  setApplication(app: Application): void {
    this.app = app;
  }

  /**
   * Register services and bindings.
   * This phase must have no side effects - only registration and binding.
   * Called during the register phase of the application lifecycle.
   */
  abstract register(): void;

  /**
   * Boot services and perform initialization.
   * This phase may have side effects and execute code.
   * Called during the boot phase of the application lifecycle.
   */
  abstract boot(): void | Promise<void>;

  /**
   * DX helper: register a service class with sensible defaults.
   * Default: singleton binding using the class as the token.
   */
  protected service<T>(
    ServiceClass: new (...args: never[]) => T,
    options?: { singleton?: boolean },
  ): void {
    if (!this.container.isRegistering()) {
      throw new Error('ServiceProvider: service() must be called during register() phase');
    }

    const singleton = options?.singleton !== false;
    if (singleton) {
      this.container.singleton(ServiceClass, () => new ServiceClass());
    } else {
      this.container.bind(ServiceClass, () => new ServiceClass());
    }
  }

  /**
   * DX helper: register a command class as transient and into the registry.
   * Uses the class as the token; infers name/description from an instance.
   * Supports optional static `inject` array of tokens for constructor deps.
   */
  protected command<C extends Command>(
    CommandClass: new (...args: never[]) => C,
    metadata?: CommandMetadata,
  ): void {
    if (!this.container.isRegistering()) {
      throw new Error('ServiceProvider: command() must be called during register() phase');
    }

    const inject: Token[] | undefined = (CommandClass as unknown as { inject?: Token[] }).inject;

    const factory = () => {
      const args = inject ? inject.map((token) => this.container.resolve(token as Token)) : [];
      // If constructor expects args but none provided, guide the developer
      if ((CommandClass as unknown as { length: number }).length > args.length) {
        throw new Error(
          `Command ${CommandClass.name} expects constructor arguments. ` +
          `Provide a static "inject" array on the class, e.g. "static inject = [SomeService];"`,
        );
      }
      return new CommandClass(...(args as never[]));
    };

    // Bind as transient
    this.container.bind(CommandClass, factory);

    // Infer command name/description from a one-off instance
    const instance = factory();
    const name = instance.name || inferCommandName(CommandClass.name);
    const description = instance.description || `${CommandClass.name} command`;

    this.commandRegistry.register({
      name,
      description,
      handler: CommandClass,
      metadata,
    });
  }
}

/**
 * Best-effort name inference if a command does not set `name`.
 */
function inferCommandName(className: string): string {
  return className
    .replace(/Command$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}
