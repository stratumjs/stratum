import { z } from 'zod';
import { redactSecrets } from './Secrets.js';
import type { ConfigRepository } from './ConfigRepository.js';

/**
 * Validate configuration against a schema.
 * 
 * @param repo - Configuration repository to validate
 * @param schema - Zod schema to validate against
 * @param purpose - Purpose description for error messages
 * @returns Validated configuration object
 * @throws Error with redacted config if validation fails
 */
export function validateConfig<T>(
  repo: ConfigRepository,
  schema: z.ZodType<T>,
  purpose: string,
): T {
  const config = repo._all();

  const result = schema.safeParse(config);

  if (!result.success) {
    // Build error message with redacted config
    const redacted = redactSecrets(config);
    const issues = result.error.issues.map((issue) => {
      const path = issue.path.join('.');
      return `  - ${path}: ${issue.message}`;
    }).join('\n');

    throw new Error(
      `Configuration validation failed for ${purpose}:\n${issues}\n\n` +
      `Config snapshot (secrets redacted):\n${JSON.stringify(redacted, null, 2)}`,
    );
  }

  return result.data;
}
