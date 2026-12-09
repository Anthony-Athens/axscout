import "server-only";

/**
 * Fixed-window rate limiter.
 *
 * With Upstash Redis (or Vercel KV, which is Upstash) configured, counts are
 * shared by every serverless instance and survive cold starts:
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN, or
 *   KV_REST_API_URL / KV_REST_API_TOKEN
 *
 * Without them it falls back to an in-memory counter. That only limits a
 * single warm instance, so treat it as a stopgap rather than real protection.
 */

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  /** Seconds until the current window resets. */
  retryAfter: number;
};

type Options = {
  /** Namespace for the key, e.g. "contact". */
  prefix: string;
  /** Caller identity, e.g. client IP. */
  identifier: string;
  limit: number;
  windowSeconds: number;
};

const memoryWindows = new Map<string, { count: number; resetAt: number }>();
const MEMORY_MAX_KEYS = 5000;

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

function memoryLimit(key: string, limit: number, windowSeconds: number): RateLimitResult {
  const now = Date.now();
  let entry = memoryWindows.get(key);
  if (!entry || entry.resetAt <= now) {
    if (memoryWindows.size >= MEMORY_MAX_KEYS) {
      for (const [storedKey, stored] of memoryWindows) {
        if (stored.resetAt <= now) memoryWindows.delete(storedKey);
      }
      if (memoryWindows.size >= MEMORY_MAX_KEYS) memoryWindows.clear();
    }
    entry = { count: 0, resetAt: now + windowSeconds * 1000 };
    memoryWindows.set(key, entry);
  }
  entry.count += 1;
  return {
    allowed: entry.count <= limit,
    remaining: Math.max(limit - entry.count, 0),
    retryAfter: Math.max(Math.ceil((entry.resetAt - now) / 1000), 1),
  };
}

async function redisLimit(
  config: { url: string; token: string },
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  // INCR then set the expiry only when the key is new (NX), in one round trip.
  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, String(windowSeconds), "NX"],
      ["TTL", key],
    ]),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Rate-limit store responded with ${response.status}`);
  const [incr, , ttl] = (await response.json()) as { result?: number; error?: string }[];
  if (typeof incr?.result !== "number") throw new Error(incr?.error ?? "Unexpected rate-limit response");
  const count = incr.result;
  const seconds = typeof ttl?.result === "number" && ttl.result > 0 ? ttl.result : windowSeconds;
  return { allowed: count <= limit, remaining: Math.max(limit - count, 0), retryAfter: seconds };
}

export async function rateLimit({ prefix, identifier, limit, windowSeconds }: Options): Promise<RateLimitResult> {
  const key = `ratelimit:${prefix}:${identifier}`;
  const config = redisConfig();
  if (config) {
    try {
      return await redisLimit(config, key, limit, windowSeconds);
    } catch (error) {
      console.warn("Shared rate-limit store unavailable; using in-memory fallback.", error);
    }
  }
  return memoryLimit(key, limit, windowSeconds);
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip")?.trim() || "unknown";
}
