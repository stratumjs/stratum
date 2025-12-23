# StratumJS Plugins

StratumJS supports a minimal plugin system based on ServiceProviders. Plugins allow you to extend the framework without modifying core internals.

## Plugin Contract

A plugin is a package that exports a `Plugin` object:

```typescript
import type { Plugin } from '@stratumjs/core';

export const MyPlugin: Plugin = {
  name: '@my-org/my-plugin',
  providers: [MyServiceProvider],
};
```

## Plugin Structure

A plugin package should:

1. **Depend on `@stratumjs/core`** - Access to framework APIs
2. **Export a `Plugin` object** - Defines the plugin name and providers
3. **Provide ServiceProviders** - Register services, commands, middleware, and event listeners

## Using Plugins

To use a plugin in your application:

1. **Install the plugin package** (via pnpm workspace or npm)

2. **Import the plugin's providers**:

```typescript
import { LoggerProvider } from '@stratumjs/plugin-logger';

// Register the provider with your application
app.register(new LoggerProvider());
```

3. **That's it!** The plugin's providers will be registered and booted with your application.

## Plugin Capabilities

Plugins can:

- **Register services** via DI container
- **Register commands** via command registry
- **Register middleware** via middleware pipeline
- **Listen to events** via event bus
- **Access application lifecycle** via ServiceProvider hooks

## Example: Logger Plugin

The `@stratumjs/plugin-logger` package demonstrates a simple plugin that:

- Listens to command lifecycle events
- Logs command execution, failures, denials, and rate limits
- Requires no configuration

```typescript
import { LoggerProvider } from '@stratumjs/plugin-logger';

app.register(new LoggerProvider());
```

## Best Practices

1. **Keep plugins focused** - Each plugin should have a single responsibility
2. **Use dependency injection** - Bind services via container, not globals
3. **Respect lifecycle** - Only register during `register()`, only execute during `boot()`
4. **Document events** - If your plugin emits events, document them clearly
5. **No side effects in constructors** - Follow ServiceProvider patterns

## Plugin Discovery

StratumJS does **not** provide automatic plugin discovery. You must explicitly register plugin providers in your application code. This keeps the system predictable and explicit.
