import { ApiError, getClientIp } from "./api";

type Bucket = { count: number; resetAt: number };
const store = (globalThis as unknown as { __rl?: Map<string, Bucket> }).__rl ?? new Map<string, Bucket>();
(globalThis as unknown as { __rl?: Map<string, Bucket> }).__rl = store;

/**
 * Fixed-window in-memory rate limiter.
 * NOTE: memory is per server instance. For multi-instance / serverless deployments,
 * swap this for a shared store (e.g. Upstash Redis) using the same interface.
 */
export function rateLimit(req: Request, key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const id = `${key}:${getClientIp(req)}`;
  const bucket = store.get(id);

  if (!bucket || bucket.resetAt <= now) {
    store.set(id, { count: 1, resetAt: now + windowMs });
  } else {
    bucket.count += 1;
    if (bucket.count > limit) {
      const retry = Math.ceil((bucket.resetAt - now) / 1000);
      throw new ApiError(429, `Too many requests. Please try again in ${retry} seconds.`);
    }
  }

  if (store.size > 5000) {
    for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
  }
}

/** Clears a visitor's counter, e.g. after a successful login, so only failed attempts add up. */
export function resetRateLimit(req: Request, key: string) {
  store.delete(`${key}:${getClientIp(req)}`);
}
