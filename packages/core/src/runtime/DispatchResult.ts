/**
 * Result of command dispatch.
 * Used by middleware to signal denial reasons without exceptions.
 */
export type DispatchResult =
  | { ok: true }
  | { ok: false; kind: 'denied'; reason: 'permissions' }
  | { ok: false; kind: 'rate_limited'; retryAfterMs: number };
