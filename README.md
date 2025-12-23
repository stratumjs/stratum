# StratumJS

An opinionated TypeScript framework for Discord bot development, inspired by Laravel's architecture and philosophy.

## Architecture

StratumJS is built with strict architectural principles:

- **Discord.js is internal**: Never exposed in public APIs
- **Explicit composition**: No magic, no decorators, no reflection
- **Lifecycle control**: Service providers have strict register/boot phases
- **Opinionated defaults**: Conventions over configuration

## Development

This is a pnpm monorepo:

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Type check all packages
pnpm typecheck
```

## Example

See `example/` for a minimal example demonstrating framework usage.

## Plugins

StratumJS supports a minimal plugin system. See [docs/plugins.md](docs/plugins.md) for details.
