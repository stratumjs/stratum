import type { Container } from '../container/Container.js';
import type { Token } from '../container/types.js';
import type { EventMap } from './EventMap.js';
import type { EventName, Listener } from './Listener.js';

/**
 * Event bus for framework events.
 * Provides publish-subscribe functionality with lifecycle enforcement.
 */
export class EventBus {
  /**
   * Registered listeners by event name.
   * Map<eventName, Array<listenerToken>>
   */
  private readonly listeners = new Map<EventName, Token<Listener>[]>();

  /**
   * Whether the bus is in registration phase.
   */
  private isRegistering = true;

  constructor(private readonly container: Container) {}

  /**
   * Mark the bus as ready for emitting.
   * Called by Application when boot phase begins.
   */
  allowEmitting(): void {
    this.isRegistering = false;
  }

  /**
   * Register an event listener.
   * Must be called during provider registration phase.
   * 
   * @param event - Event name to listen to
   * @param listener - Listener token (resolved from container during emit)
   * @throws Error if called after registration phase
   */
  listen<E extends EventName>(event: E, listener: Token<Listener<E>>): void {
    if (!this.isRegistering) {
      throw new Error('EventBus: listen() must be called during ServiceProvider.register() phase');
    }

    const tokens = this.listeners.get(event) ?? [];
    tokens.push(listener);
    this.listeners.set(event, tokens);
  }

  /**
   * Emit an event to all registered listeners.
   * Must be called after boot phase.
   * 
   * @param event - Event name
   * @param payload - Event payload
   * @throws Error if called during registration phase
   */
  async emit<E extends EventName>(event: E, payload: EventMap[E]): Promise<void> {
    if (this.isRegistering) {
      throw new Error('EventBus: emit() must be called during runtime phase (after app.boot())');
    }

    const tokens = this.listeners.get(event) ?? [];

    // Execute listeners sequentially for predictability
    for (const token of tokens) {
      try {
        const listener = this.container.resolve(token);
        await listener.handle(payload);
      } catch (error) {
        // Log error but continue to next listener
        console.error(`Error in event listener for ${event}:`, error);
      }
    }
  }
}
