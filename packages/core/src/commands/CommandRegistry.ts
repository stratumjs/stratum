import type { CommandDefinition } from './CommandDefinition.js';
import type { CommandManifestEntry } from './CommandManifest.js';
import type { Container } from '../container/Container.js';
import type { Command } from '../command/Command.js';
import type { CommandContext } from '../command/CommandContext.js';

/**
 * Registry for framework commands.
 * Stores command definitions and resolves command instances via the DI container.
 */
export class CommandRegistry {
  /**
   * Internal storage of command definitions by name
   */
  private readonly commands = new Map<string, CommandDefinition>();

  /**
   * DI container for resolving command instances
   */
  private container!: Container;

  /**
   * Set the container for command resolution.
   * Called by the Application during initialization.
   */
  setContainer(container: Container): void {
    this.container = container;
  }

  /**
   * Register a command definition.
   * 
   * @throws Error if a command with the same name is already registered
   */
  register(definition: CommandDefinition): void {
    if (this.commands.has(definition.name)) {
      throw new Error(`Command already registered: ${definition.name}`);
    }

    this.commands.set(definition.name, definition);
  }

  /**
   * Get a command definition by name.
   */
  get(name: string): CommandDefinition | undefined {
    return this.commands.get(name);
  }

  /**
   * Get all registered command definitions.
   * Useful for introspection (dashboard, MCP, etc.)
   */
  list(): CommandDefinition[] {
    return Array.from(this.commands.values());
  }

  /**
   * Generate a command manifest from registered commands.
   * Returns a deterministic, alphabetically sorted list of command entries.
   * Side-effect free - only reads from the registry.
   */
  toManifest(): CommandManifestEntry[] {
    const entries = Array.from(this.commands.values())
      .map((def) => ({
        name: def.name,
        description: def.description,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return entries;
  }

  /**
   * Resolve and execute a command by name.
   * 
   * @throws Error if command is not found
   * @throws Error if command cannot be resolved from container
   */
  async execute(name: string, context: CommandContext): Promise<void> {
    const definition = this.get(name);
    if (!definition) {
      throw new Error(`Command not found: ${name}`);
    }

    const command = this.container.resolve(definition.handler);
    await command.execute(context);
  }
}
