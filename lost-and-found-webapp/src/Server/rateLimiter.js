/**
 * In-memory sliding-window rate limiter middleware.
 * Protects API endpoints from burst abuse without external dependencies.
 */
function createRateLimiter({ windowMs = 60_000, max = 100 } = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const key = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;

    const timestamps = (hits.get(key) || []).filter((ts) => ts > windowStart);
    if (timestamps.length >= max) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      return res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
    }

    timestamps.push(now);
    hits.set(key, timestamps);

    // Prevent unbounded map growth across long-lived processes
    if (hits.size > 5000) {
      for (const [entryKey, entryTimes] of hits.entries()) {
        if (entryTimes.every((ts) => ts <= windowStart)) {
          hits.delete(entryKey);
        }
      }
    }

    next();
  };
}

module.exports = { createRateLimiter };
