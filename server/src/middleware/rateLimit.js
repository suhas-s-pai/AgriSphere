/**
 * Simple in-memory sliding-window rate limiter for biometric & sensitive endpoints.
 */
const buckets = new Map();

export function createRateLimiter({
  windowMs = 60_000,
  maxRequests = 20,
  keyPrefix = 'rl',
  message = 'Too many requests. Please wait a moment and try again.',
} = {}) {
  return (req, res, next) => {
    const userId = req.user?.id || req.ip || 'anonymous';
    const key = `${keyPrefix}:${userId}`;
    const now = Date.now();
    const cutoff = now - windowMs;

    const existing = buckets.get(key) || [];
    const recent = existing.filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      const oldest = recent[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        status: 'error',
        code: 'RATE_LIMIT_EXCEEDED',
        message,
        retryAfterSeconds: retryAfterSec,
      });
    }

    recent.push(now);
    buckets.set(key, recent);
    return next();
  };
}

export function clearRateLimiterForTesting() {
  buckets.clear();
}
