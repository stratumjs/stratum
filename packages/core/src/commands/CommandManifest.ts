/**
 * Command manifest entry.
 * Represents the deployable shape of a command.
 * Intentionally minimal - no options or subcommands yet.
 */
export interface CommandManifestEntry {
  /**
   * Command name (must match Discord slash command naming rules)
   */
  name: string;

  /**
   * Human-readable description of the command
   */
  description: string;
}
