import { z } from 'zod';
import { AppSchema } from './Schema.js';

/**
 * Runtime configuration schema.
 * Requires Discord token for runtime usage.
 */
export const RuntimeConfigSchema = AppSchema.extend({
  discord: AppSchema.shape.discord.extend({
    token: z.string().min(1),
  }),
});

/**
 * CLI deploy configuration schema.
 * Requires Discord token and application ID for deployment.
 */
export const CliDeployConfigSchema = AppSchema.extend({
  discord: AppSchema.shape.discord.extend({
    token: z.string().min(1),
    applicationId: z.string().min(1),
  }),
});
