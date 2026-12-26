/**
 * Security middleware: sliding-window rate limiters, safe error handler, and input validators.
 * Never logs API keys, passwords, or access tokens.
 */

export function createRateLimiter({ windowMs = 60_000, max = 60, label = 'api' } = {}) {
  const buckets = new Map();

  return (req, res, next) => {
    const key = `${label}:${req.ip || 'local'}`;
    const now = Date.now();
    const recent = (buckets.get(key) || []).filter((ts) => now - ts < windowMs);

    if (recent.length >= max) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a minute and try again.',
      });
    }

    recent.push(now);
    buckets.set(key, recent);

    // Lightweight periodic cleanup when map grows large
    if (buckets.size > 500) {
      for (const [k, arr] of buckets.entries()) {
        const alive = arr.filter((ts) => now - ts < windowMs);
        if (alive.length === 0) buckets.delete(k);
        else buckets.set(k, alive);
      }
    }
    next();
  };
}

export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

export function errorHandler(err, _req, res, _next) {
  const status = Number.isInteger(err?.status) ? err.status : 500;
  // Never leak stack traces or credentials in API responses
  const safeMessage =
    status < 500
      ? err?.message || 'Invalid request'
      : err?.publicMessage || 'Internal server error';
  console.error(`[PocketSaathi API] ${status}: ${safeMessage}`);
  res.status(status).json({ error: safeMessage });
}
