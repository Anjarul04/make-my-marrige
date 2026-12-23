import "server-only";

import { createHash } from "node:crypto";

type RateLimitEntry = { count: number; resetAt: number };

const attempts = new Map<string, RateLimitEntry>();
const maximumEntries = 10_000;

export function checkAuthRateLimit(
  scope: "login" | "signup" | "invite",
  address: string,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const key = createHash("sha256").update(`${scope}:${address}`).digest("hex");
  const windowMs = scope === "login" ? 15 * 60_000 : 60 * 60_000;
  const limit = scope === "login" ? 10 : scope === "signup" ? 5 : 10;

  for (const [entryKey, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(entryKey);
  }

  let entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    attempts.set(key, entry);
  }

  if (attempts.size > maximumEntries) {
    const oldestKey = attempts.keys().next().value;
    if (oldestKey) attempts.delete(oldestKey);
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function requestAddress(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}
