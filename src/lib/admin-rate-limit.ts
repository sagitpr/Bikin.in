import { isSupabaseEnabled, supabaseRest } from "@/lib/supabase-rest";

interface AttemptRecord {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
}

interface SupabaseAttemptRow {
  client_key: string;
  failures: number;
  first_failure_at: string;
  locked_until: string | null;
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

export async function checkRateLimit(key: string): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
}> {
  const now = Date.now();
  cleanupExpired(now);

  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabaseAttemptRow[]>(
      `admin_login_attempts?client_key=eq.${encodeURIComponent(key)}&select=*`
    );
    if (res.ok && Array.isArray(res.data)) {
      const row = res.data[0];
      if (!row) {
        return { allowed: true, retryAfterSeconds: 0, remainingAttempts: MAX_FAILURES };
      }
      const lockedUntil = row.locked_until ? Date.parse(row.locked_until) : 0;
      const firstFailureAt = Date.parse(row.first_failure_at) || now;

      if (lockedUntil > now) {
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil((lockedUntil - now) / 1000),
          remainingAttempts: 0,
        };
      }
      if (now - firstFailureAt > WINDOW_MS) {
        await supabaseRest(
          `admin_login_attempts?client_key=eq.${encodeURIComponent(key)}`,
          { method: "DELETE" }
        );
        return { allowed: true, retryAfterSeconds: 0, remainingAttempts: MAX_FAILURES };
      }
      return {
        allowed: true,
        retryAfterSeconds: 0,
        remainingAttempts: Math.max(0, MAX_FAILURES - row.failures),
      };
    }
  }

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

export async function recordLoginFailure(
  key: string,
  weight = 1
): Promise<{
  locked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
}> {
  const now = Date.now();

  if (isSupabaseEnabled()) {
    const existingRes = await supabaseRest<SupabaseAttemptRow[]>(
      `admin_login_attempts?client_key=eq.${encodeURIComponent(key)}&select=*`
    );
    if (existingRes.ok && Array.isArray(existingRes.data)) {
      const existing = existingRes.data[0];
      const existingFirst = existing ? Date.parse(existing.first_failure_at) : 0;
      const expired = !existing || now - existingFirst > WINDOW_MS;

      const failures = expired ? weight : existing.failures + weight;
      const firstFailureAtIso = expired
        ? new Date(now).toISOString()
        : existing.first_failure_at;
      const lockedUntilMs =
        failures >= MAX_FAILURES
          ? now + LOCKOUT_MS
          : existing?.locked_until
          ? Date.parse(existing.locked_until)
          : 0;
      const lockedUntilIso =
        lockedUntilMs > now ? new Date(lockedUntilMs).toISOString() : null;

      await supabaseRest("admin_login_attempts?on_conflict=client_key", {
        method: "POST",
        prefer: "resolution=merge-duplicates",
        body: {
          client_key: key,
          failures,
          first_failure_at: firstFailureAtIso,
          locked_until: lockedUntilIso,
        },
      });

      return {
        locked: lockedUntilMs > now,
        retryAfterSeconds:
          lockedUntilMs > now ? Math.ceil((lockedUntilMs - now) / 1000) : 0,
        remainingAttempts: Math.max(0, MAX_FAILURES - failures),
      };
    }
  }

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
  const lockedUntil =
    failures >= MAX_FAILURES ? now + LOCKOUT_MS : existing.lockedUntil;
  attempts.set(key, {
    failures,
    firstFailureAt: existing.firstFailureAt,
    lockedUntil,
  });

  return {
    locked: lockedUntil > now,
    retryAfterSeconds:
      lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0,
    remainingAttempts: Math.max(0, MAX_FAILURES - failures),
  };
}

export async function clearLoginFailures(key: string): Promise<void> {
  attempts.delete(key);
  if (isSupabaseEnabled()) {
    await supabaseRest(
      `admin_login_attempts?client_key=eq.${encodeURIComponent(key)}`,
      { method: "DELETE" }
    );
  }
}

export async function consumeChallengeNonce(
  nonce: string,
  ttlMs = 3 * 60 * 1000
): Promise<boolean> {
  const now = Date.now();
  cleanupExpired(now);

  if (isSupabaseEnabled()) {
    const expiresAt = new Date(now + ttlMs).toISOString();
    const res = await supabaseRest("admin_auth_nonces", {
      method: "POST",
      prefer: "return=minimal",
      body: { nonce, expires_at: expiresAt },
    });
    if (res.ok) return true;
    // 409 Conflict means nonce already exists (replay attack!)
    if (res.status === 409) return false;
  }

  if (usedNonces.has(nonce)) {
    return false;
  }
  usedNonces.set(nonce, now + ttlMs);
  return true;
}

export async function logAdminAuditEvent(params: {
  eventType: string;
  clientIp: string;
  userAgent: string;
  detail: string;
}): Promise<void> {
  if (!isSupabaseEnabled()) return;
  await supabaseRest("admin_audit_logs", {
    method: "POST",
    prefer: "return=minimal",
    body: {
      event_type: params.eventType,
      client_ip: params.clientIp.split(",")[0]?.trim() || "unknown",
      user_agent: params.userAgent.slice(0, 200),
      detail: params.detail.slice(0, 300),
    },
  });
}
