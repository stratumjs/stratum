# Discord Bot Example

This example demonstrates how to use the StratumJS framework with Discord.js via the Discord runtime adapter.

## Prerequisites

- Node.js 20+
- A Discord bot token
- A Discord application ID
- (Optional) A Discord guild ID for faster testing

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Set your Discord credentials:
   ```bash
   export DISCORD_TOKEN=your_bot_token_here
   export DISCORD_APPLICATION_ID=your_application_id_here
   export DISCORD_GUILD_ID=your_guild_id_here  # Optional, for faster testing
   ```
   
   Or on Windows:
   ```powershell
   $env:DISCORD_TOKEN="your_bot_token_here"
   $env:DISCORD_APPLICATION_ID="your_application_id_here"
   $env:DISCORD_GUILD_ID="your_guild_id_here"  # Optional
   ```

3. Build the framework and example:
   ```bash
   # From repository root
   pnpm build
   
   # Build the example
   cd examples/discord-bot
   pnpm build
   ```

## Deployment

**Deploy commands to Discord before running the bot:**

```bash
# From the example directory
pnpm exec stratumjs deploy src/index.ts
```

Or from the repository root:
```bash
pnpm exec --filter discord-bot-example stratumjs deploy src/index.ts
```

The deploy command will:
1. Load your application
2. Boot it (without starting the runtime)
3. Generate a command manifest from registered commands
4. Deploy commands to Discord (guild-scoped if `DISCORD_GUILD_ID` is set, global otherwise)

**Note:** Global command deployments can take up to 1 hour to propagate. Guild-scoped deployments are instant.

## Running the Bot

After deploying commands, run the bot:

```bash
pnpm start
```

The bot will:
1. Connect to Discord
2. Listen for slash command interactions
3. Route commands through the framework's command registry
4. Execute commands and send responses

## How It Works

1. **Deployment Phase:**
   - The CLI loads your application and boots it
   - Commands are registered via `AppServiceProvider`
   - A manifest is generated from the command registry
   - Commands are deployed to Discord via REST API

2. **Runtime Phase:**
   - The `DiscordRuntime` connects to Discord and listens for interactions
   - When a user invokes `/ping`, Discord sends an interaction event
   - The runtime maps the Discord interaction to a framework `CommandContext`
   - The command registry resolves and executes the `PingCommand`
   - The command uses `context.reply()` to send a response back to Discord

## Workflow

1. **Develop:** Write commands and register them in service providers
2. **Deploy:** Run `stratumjs deploy` to register commands with Discord
3. **Run:** Start the bot with `pnpm start` to handle command invocations

This separation allows you to deploy commands independently of running the bot, making it safe to run repeatedly and automate in CI/CD pipelines.
