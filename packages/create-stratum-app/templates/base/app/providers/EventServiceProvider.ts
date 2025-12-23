import { ServiceProvider } from '@stratumjs/core';

/**
 * Service provider for event listeners.
 * Register event listeners here.
 */
export class EventServiceProvider extends ServiceProvider {
  register(): void {
    // Register event listeners
    // Example:
    // const MyListenerToken: Token<Listener<'event.name'>> = 'MyListener';
    // this.container.singleton(MyListenerToken, () => new MyListener());
    // this.listen('event.name', MyListenerToken);
  }

  async boot(): Promise<void> {
    // Boot-time event listener initialization
  }
}
