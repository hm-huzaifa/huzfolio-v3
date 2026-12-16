/**
 * In-memory, per-instance limits. Serverless instances do not share memory, so this
 * slows down bursts against one instance; Turnstile is the main bot gate.
 */
export function createThrottle(
  limit: number,
  windowMs: number,
  maxKeys = 5000,
) {
  const hits = new Map<string, number[]>();

  return function allow(key: string, now: number = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter(
      (time) => now - time < windowMs,
    );
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > maxKeys) {
      const oldest = hits.keys().next().value;
      if (oldest !== undefined) hits.delete(oldest);
    }
    return true;
  };
}

/** Remembers keys for `ttlMs` so a retried submission is delivered once. */
export function createSeenSet(ttlMs: number, maxKeys = 5000) {
  const seen = new Map<string, number>();

  return {
    has(key: string, now: number = Date.now()): boolean {
      const at = seen.get(key);
      if (at === undefined) return false;
      if (now - at > ttlMs) {
        seen.delete(key);
        return false;
      }
      return true;
    },
    add(key: string, now: number = Date.now()): void {
      seen.set(key, now);
      if (seen.size > maxKeys) {
        const oldest = seen.keys().next().value;
        if (oldest !== undefined) seen.delete(oldest);
      }
    },
  };
}
