# __APP_NAME__

A StratumJS Discord bot application.

> Architecture: Commands orchestrate. Services own business logic.
> Keep commands thin; put domain logic into services resolved via DI.

## Getting Started

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env and add your Discord token and application ID
   ```

3. **Run in development mode:**
   ```bash
   pnpm dev
   ```

4. **Build for production:**
   ```bash
   pnpm build
   pnpm start
   ```

## Project Structure

- `app/` - Application code
  - `commands/` - Discord slash commands
  - `listeners/` - Event listeners
  - `providers/` - Service providers
  - `bootstrap.ts` - Application bootstrap
  - `main.ts` - Entry point
- `config/` - Configuration files
  - `app.ts` - Application config
  - `discord.ts` - Discord runtime config
  - `plugins.ts` - Plugin configuration

## Creating Commands

The StratumJS CLI is included as a dev dependency. Use it to generate new commands:

```bash
pnpm exec stratumjs make:command MyCommand
```

This will create a new command file in `app/commands/`. Then:

1. Bind the command in `app/providers/CommandServiceProvider.ts`
2. Register it with the command registry
3. Deploy commands to Discord: `pnpm exec stratumjs deploy app/main.ts`

**Note:** The CLI is available via `pnpm exec` or you can add it to your scripts in `package.json` if preferred.

## Documentation

For more information, see the [StratumJS documentation](https://github.com/stratumjs/stratumjs).
