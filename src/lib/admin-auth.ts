import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";

export const ADMIN_COOKIE_NAME = "bikin_admin_session";
export const ADMIN_GATE_COOKIE_NAME = "bikin_admin_gate";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 4; // 4 jam
const ADMIN_GATE_TTL_SECONDS = 60 * 15; // 15 menit
const CHALLENGE_TTL_SECONDS = 60 * 3; // 3 menit
const MIN_HUMAN_SUBMIT_MS = 1200;

export interface AdminSessionPayload {
  sub: string;
  iat: number;
  exp: number;
  jti: string;
  uaHash: string;
}

export interface ChallengePayload {
  nonce: string;
  iat: number;
  exp: number;
  answer: number;
  uaHash: string;
}

export interface AdminAccountConfig {
  username: string;
  password: string;
  pin: string;
}

function parseAdminAccount(
  username?: string,
  password?: string,
  pin?: string
): AdminAccountConfig | null {
  const u = username?.trim() ?? "";
  const p = password ?? "";
  const k = pin?.trim() ?? "";
  if (u.length >= 3 && p.length >= 6 && /^\d{6}$/.test(k)) {
    return { username: u, password: p, pin: k };
  }
  return null;
}

function getEnvConfig() {
  const accounts: AdminAccountConfig[] = [];

  const primary = parseAdminAccount(
    process.env.ADMIN_USERNAME,
    process.env.ADMIN_PASSWORD,
    process.env.ADMIN_PIN
  );
  if (primary) accounts.push(primary);

  for (let i = 1; i <= 10; i++) {
    const extra = parseAdminAccount(
      process.env[`ADMIN_USERNAME_${i}`],
      process.env[`ADMIN_PASSWORD_${i}`],
      process.env[`ADMIN_PIN_${i}`]
    );
    if (extra) accounts.push(extra);
  }

  const secret = process.env.ADMIN_AUTH_SECRET?.trim() ?? "";
  const rawLoginPath = process.env.ADMIN_LOGIN_PATH?.trim() ?? "";

  const normalizedPath =
    rawLoginPath && !rawLoginPath.startsWith("/")
      ? `/${rawLoginPath}`
      : rawLoginPath;
  const loginPath =
    normalizedPath.length > 1
      ? normalizedPath.replace(/\/+$/, "")
      : normalizedPath;

  const validLoginPath =
    loginPath.length >= 6 &&
    loginPath !== "/login" &&
    loginPath !== "/admin" &&
    !loginPath.startsWith("/api");

  const isConfigured =
    accounts.length > 0 && secret.length >= 16 && validLoginPath;

  return {
    accounts,
    secret,
    loginPath,
    isConfigured,
  };
}

export function getAdminLoginPath(): string | null {
  const cfg = getEnvConfig();
  return cfg.isConfigured ? cfg.loginPath : null;
}

export function isAdminAuthConfigured(): boolean {
  return getEnvConfig().isConfigured;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function signString(data: string, secret: string): Promise<string> {
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return toBase64Url(new Uint8Array(sig));
}

async function verifySignature(
  data: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const sigBytes = fromBase64Url(signature);
  if (!sigBytes) return false;
  const key = await importHmacKey(secret);
  const rawSig = new Uint8Array(sigBytes).buffer;
  return crypto.subtle.verify("HMAC", key, rawSig, new TextEncoder().encode(data));
}

export async function hashUserAgent(userAgent: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(userAgent || "unknown")
  );
  return toBase64Url(new Uint8Array(digest)).slice(0, 16);
}

export async function constantTimeSecretEquals(
  input: string,
  expected: string
): Promise<boolean> {
  const { secret } = getEnvConfig();
  const key = secret || "fallback-compare-key";
  const a = await signString(`cmp:${input}`, key);
  const b = await signString(`cmp:${expected}`, key);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyAdminCredentials(params: {
  username: string;
  password: string;
  pin: string;
}): Promise<{ ok: boolean; configured: boolean }> {
  const cfg = getEnvConfig();
  if (!cfg.isConfigured) {
    return { ok: false, configured: false };
  }

  let matched = false;
  const normalizedInputUser = params.username.trim().toLowerCase();
  for (const account of cfg.accounts) {
    const [userOk, passOk, pinOk] = await Promise.all([
      constantTimeSecretEquals(
        normalizedInputUser,
        account.username.toLowerCase()
      ),
      constantTimeSecretEquals(params.password, account.password),
      constantTimeSecretEquals(params.pin.trim(), account.pin),
    ]);
    if (userOk && passOk && pinOk) {
      matched = true;
    }
  }

  return { ok: matched, configured: true };
}

function generateSimpleMathChallenge(bytes: Uint8Array): {
  question: string;
  answer: number;
} {
  const isMultiply = bytes[0] % 2 === 1;

  if (isMultiply) {
    const a = (bytes[1] % 12) + 3; // 3..14
    const b = (bytes[2] % 9) + 2;  // 2..10
    return {
      question: `${a} × ${b} = ?`,
      answer: a * b,
    };
  }

  const a = (bytes[1] % 40) + 10; // 10..49
  const b = (bytes[2] % 35) + 5;  // 5..39
  return {
    question: `${a} + ${b} = ?`,
    answer: a + b,
  };
}

export async function createChallenge(userAgent: string): Promise<{
  token: string;
  question: string;
} | null> {
  const { secret, isConfigured } = getEnvConfig();
  if (!isConfigured) return null;

  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const nonce = toBase64Url(bytes);
  const { question, answer } = generateSimpleMathChallenge(bytes);

  const now = Date.now();
  const payload: ChallengePayload = {
    nonce,
    iat: now,
    exp: now + CHALLENGE_TTL_SECONDS * 1000,
    answer,
    uaHash: await hashUserAgent(userAgent),
  };

  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await signString(`chl:${encoded}`, secret);
  return { token: `${encoded}.${sig}`, question };
}

export async function verifyChallengeToken(params: {
  token: string;
  answerInput: string;
  userAgent: string;
}): Promise<{ ok: boolean; nonce?: string; reason?: string }> {
  const { secret, isConfigured } = getEnvConfig();
  if (!isConfigured) return { ok: false, reason: "Konfigurasi server belum lengkap." };

  const parts = params.token.split(".");
  if (parts.length !== 2) return { ok: false, reason: "Challenge tidak valid." };

  const [encoded, sig] = parts;
  const validSig = await verifySignature(`chl:${encoded}`, sig, secret);
  if (!validSig) return { ok: false, reason: "Signature challenge tidak valid." };

  const decodedBytes = fromBase64Url(encoded);
  if (!decodedBytes) return { ok: false, reason: "Challenge rusak." };

  let payload: ChallengePayload;
  try {
    payload = JSON.parse(new TextDecoder().decode(decodedBytes)) as ChallengePayload;
  } catch {
    return { ok: false, reason: "Payload challenge tidak valid." };
  }

  const now = Date.now();
  if (now > payload.exp) {
    return { ok: false, reason: "Challenge kedaluwarsa. Muat ulang verifikasi." };
  }
  if (now - payload.iat < MIN_HUMAN_SUBMIT_MS) {
    return { ok: false, reason: "Permintaan terlalu cepat. Silakan coba lagi." };
  }

  const currentUaHash = await hashUserAgent(params.userAgent);
  if (currentUaHash !== payload.uaHash) {
    return { ok: false, reason: "Sesi browser berubah. Muat ulang halaman." };
  }

  const numericAnswer = Number(params.answerInput.trim());
  if (!Number.isInteger(numericAnswer) || numericAnswer !== payload.answer) {
    return { ok: false, reason: "Jawaban verifikasi manusia salah." };
  }

  return { ok: true, nonce: payload.nonce };
}

export async function createAdminSessionToken(
  username: string,
  userAgent: string
): Promise<string> {
  const { secret } = getEnvConfig();
  const jtiBytes = new Uint8Array(16);
  crypto.getRandomValues(jtiBytes);

  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    sub: username,
    iat: now,
    exp: now + ADMIN_SESSION_TTL_SECONDS,
    jti: toBase64Url(jtiBytes),
    uaHash: await hashUserAgent(userAgent),
  };

  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await signString(`ses:${encoded}`, secret);
  return `${encoded}.${sig}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined,
  userAgent: string
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  const { secret, accounts, isConfigured } = getEnvConfig();
  if (!isConfigured) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const validSig = await verifySignature(`ses:${encoded}`, sig, secret);
  if (!validSig) return null;

  const decodedBytes = fromBase64Url(encoded);
  if (!decodedBytes) return null;

  let payload: AdminSessionPayload;
  try {
    payload = JSON.parse(new TextDecoder().decode(decodedBytes)) as AdminSessionPayload;
  } catch {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (!payload.exp || now >= payload.exp) return null;
  if (
    !accounts.some(
      (account) => account.username.toLowerCase() === payload.sub.toLowerCase()
    )
  ) {
    return null;
  }

  const currentUaHash = await hashUserAgent(userAgent);
  if (payload.uaHash !== currentUaHash) return null;

  return payload;
}

export async function createAdminGateToken(userAgent: string): Promise<string> {
  const { secret } = getEnvConfig();
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    gate: true,
    iat: now,
    exp: now + ADMIN_GATE_TTL_SECONDS,
    uaHash: await hashUserAgent(userAgent),
  };
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await signString(`gate:${encoded}`, secret);
  return `${encoded}.${sig}`;
}

export async function verifyAdminGateToken(
  token: string | undefined,
  userAgent: string
): Promise<boolean> {
  if (!token) return false;
  const { secret, isConfigured } = getEnvConfig();
  if (!isConfigured) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encoded, sig] = parts;
  const validSig = await verifySignature(`gate:${encoded}`, sig, secret);
  if (!validSig) return false;

  const decodedBytes = fromBase64Url(encoded);
  if (!decodedBytes) return false;

  try {
    const payload = JSON.parse(new TextDecoder().decode(decodedBytes)) as {
      gate?: boolean;
      exp?: number;
      uaHash?: string;
    };
    const now = Math.floor(Date.now() / 1000);
    if (!payload.gate || !payload.exp || now >= payload.exp) return false;
    const currentUaHash = await hashUserAgent(userAgent);
    return payload.uaHash === currentUaHash;
  } catch {
    return false;
  }
}

export async function getAdminGateValid(): Promise<boolean> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const token =
    cookieStore.get(ADMIN_GATE_COOKIE_NAME)?.value ??
    headerStore.get("x-admin-gate-token") ??
    undefined;
  const ua = headerStore.get("user-agent") ?? "";
  return verifyAdminGateToken(token, ua);
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const ua = headerStore.get("user-agent") ?? "";
  return verifyAdminSessionToken(token, ua);
}

export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    notFound();
  }
  return session;
}
