import type { EventMap } from './EventMap.js';

/**
 * Event name type (all keys of EventMap).
 */
export type EventName = keyof EventMap;

/**
 * Event listener interface.
 * Listeners are resolved via the DI container.
 */
export interface Listener<E extends EventName = EventName> {
  /**
   * Handle the event.
   * 
   * @param payload - Event payload matching the event type
   */
  handle(payload: EventMap[E]): void | Promise<void>;
}
