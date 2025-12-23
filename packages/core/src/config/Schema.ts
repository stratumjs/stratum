import { z } from 'zod';

/**
 * Base application configuration schema.
 */
export const AppSchema = z.object({
  app: z.object({
    name: z.string().default('Discord App'),
    env: z.enum(['development', 'production', 'test']).default('development'),
  }),
  discord: z
    .object({
      token: z.string().min(1),
      applicationId: z.string().min(1).optional(),
      guildId: z.string().min(1).optional(),
      ownerIds: z.array(z.string().min(1)).default([]),
    })
    .partial({ applicationId: true, guildId: true }), // token required by default
});

/**
 * Inferred type from base schema.
 */
export type AppConfigShape = z.infer<typeof AppSchema>;
