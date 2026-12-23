interface AttemptRecord {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
}

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit
const LOCKOUT_MS = 15 * 60 * 1000; // 15 menit

const attempts = new Map<string, AttemptRecord>();
const usedNonces = new Map<string, number>();

function cleanupExpired(now: number) {
  for (const [key, record] of attempts.entries()) {
    if (record.lockedUntil < now && now - record.firstFailureAt > WINDOW_MS) {
      attempts.delete(key);
    }
  }
  for (const [nonce, expiresAt] of usedNonces.entries()) {
    if (expiresAt < now) {
      usedNonces.delete(nonce);
    }
  }
}

export function getClientKey(ip: string, userAgent: string): string {
  const cleanIp = ip.split(",")[0]?.trim() || "unknown";
  return `${cleanIp}::${userAgent.slice(0, 80)}`;
}

export function checkRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  const now = Date.now();
  cleanupExpired(now);

  const record = attempts.get(key);
  if (!record) {
    return { allowed: true, retryAfterSeconds: 0, remainingAttempts: MAX_FAILURES };
  }

  if (record.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((record.lockedUntil - now) / 1000),
      remainingAttempts: 0,
    };
  }

  if (now - record.firstFailureAt > WINDOW_MS) {
    attempts.delete(key);
    return { allowed: true, retryAfterSeconds: 0, remainingAttempts: MAX_FAILURES };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, MAX_FAILURES - record.failures),
  };
}

export function recordLoginFailure(key: string, weight = 1): {
  locked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  const now = Date.now();
  const existing = attempts.get(key);

  if (!existing || now - existing.firstFailureAt > WINDOW_MS) {
    const failures = weight;
    const lockedUntil = failures >= MAX_FAILURES ? now + LOCKOUT_MS : 0;
    attempts.set(key, {
      failures,
      firstFailureAt: now,
      lockedUntil,
    });
    return {
      locked: lockedUntil > 0,
      retryAfterSeconds: lockedUntil > 0 ? Math.ceil(LOCKOUT_MS / 1000) : 0,
      remainingAttempts: Math.max(0, MAX_FAILURES - failures),
    };
  }

  const failures = existing.failures + weight;
  const lockedUntil = failures >= MAX_FAILURES ? now + LOCKOUT_MS : existing.lockedUntil;
  attempts.set(key, {
    failures,
    firstFailureAt: existing.firstFailureAt,
    lockedUntil,
  });

  return {
    locked: lockedUntil > now,
    retryAfterSeconds: lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0,
    remainingAttempts: Math.max(0, MAX_FAILURES - failures),
  };
}

export function clearLoginFailures(key: string): void {
  attempts.delete(key);
}

export function consumeChallengeNonce(nonce: string, ttlMs = 3 * 60 * 1000): boolean {
  const now = Date.now();
  cleanupExpired(now);
  if (usedNonces.has(nonce)) {
    return false;
  }
  usedNonces.set(nonce, now + ttlMs);
  return true;
}
