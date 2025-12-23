import type { Token, Factory } from './types.js';

/**
 * Binding type discriminator
 */
type BindingType = 'transient' | 'singleton' | 'instance';

/**
 * Internal binding representation
 */
interface Binding<T> {
  type: BindingType;
  factory?: Factory<T>;
  instance?: T;
}

/**
 * Dependency Injection container.
 * 
 * Provides explicit, synchronous service resolution with strict lifecycle enforcement.
 * 
 * Lifecycle rules:
 * - All bindings must occur during ServiceProvider.register()
 * - All resolutions must occur during ServiceProvider.boot() or later
 * - Resolving during registration phase will throw
 */
export class Container {
  /**
   * Internal storage for bindings
   */
  private readonly bindings = new Map<Token, Binding<unknown>>();

  /**
   * Cache for singleton instances
   */
  private readonly singletons = new Map<Token, unknown>();

  /**
   * Whether the container is in registration phase.
   * Set to false when boot phase begins.
   */
  private _isRegistering = true;

  /**
   * Mark the container as ready for resolution.
   * Called by the Application when boot phase begins.
   */
  allowResolution(): void {
    this._isRegistering = false;
  }

  /**
   * Check if the container is in registration phase.
   * Used for lifecycle enforcement.
   */
  isRegistering(): boolean {
    return this._isRegistering;
  }

  /**
   * Bind a token to a factory function.
   * Creates a new instance on each resolution (transient).
   * 
   * @throws Error if called after registration phase
   */
  bind<T>(token: Token<T>, factory: Factory<T>): void {
    this.ensureRegistering();
    this.bindings.set(token, { type: 'transient', factory });
  }

  /**
   * Bind a token to a factory function as a singleton.
   * Factory is called once on first resolution, then cached.
   * 
   * @throws Error if called after registration phase
   */
  singleton<T>(token: Token<T>, factory: Factory<T>): void {
    this.ensureRegistering();
    this.bindings.set(token, { type: 'singleton', factory });
  }

  /**
   * Bind a token to a concrete instance.
   * The value is used directly on resolution.
   * 
   * @throws Error if called after registration phase
   */
  instance<T>(token: Token<T>, value: T): void {
    this.ensureRegistering();
    this.bindings.set(token, { type: 'instance', instance: value });
  }

  /**
   * Resolve a service by token.
   * 
   * @throws Error if token is not bound
   * @throws Error if called during registration phase
   */
  resolve<T>(token: Token<T>): T {
    this.ensureResolving();

    const binding = this.bindings.get(token);
    if (!binding) {
      const tokenName = this.getTokenName(token);
      throw new Error(`Service not bound: ${tokenName}`);
    }

    switch (binding.type) {
      case 'instance':
        return binding.instance as T;

      case 'singleton':
        if (!this.singletons.has(token)) {
          if (!binding.factory) {
            throw new Error(`Singleton binding missing factory for: ${this.getTokenName(token)}`);
          }
          this.singletons.set(token, binding.factory());
        }
        return this.singletons.get(token) as T;

      case 'transient':
        if (!binding.factory) {
          throw new Error(`Transient binding missing factory for: ${this.getTokenName(token)}`);
        }
        return binding.factory() as T;

      default:
        throw new Error(`Unknown binding type for: ${this.getTokenName(token)}`);
    }
  }

  /**
   * Check if a token is bound.
   */
  has(token: Token): boolean {
    return this.bindings.has(token);
  }

  /**
   * Ensure we're in registration phase.
   * @throws Error if called after registration phase
   */
  private ensureRegistering(): void {
    if (!this._isRegistering) {
      throw new Error('Container: bindings must occur during ServiceProvider.register() phase');
    }
  }

  /**
   * Ensure we're in resolution phase.
   * @throws Error if called during registration phase
   */
  private ensureResolving(): void {
    if (this._isRegistering) {
      throw new Error('Container: resolution must occur during ServiceProvider.boot() or later');
    }
  }

  /**
   * Get a human-readable name for a token.
   */
  private getTokenName(token: Token): string {
    if (typeof token === 'string') {
      return token;
    }
    if (typeof token === 'symbol') {
      return token.toString();
    }
    return token.name || 'AnonymousClass';
  }
}
