"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";

interface ChallengeState {
  token: string;
  question: string;
}

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [configured, setConfigured] = useState(true);
  const [loadingChallenge, setLoadingChallenge] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockSeconds, setLockSeconds] = useState(0);

  const loadChallenge = useCallback(async () => {
    setLoadingChallenge(true);
    setChallengeAnswer("");
    try {
      const res = await fetch("/api/admin/auth/challenge", {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        token?: string;
        question?: string;
        message?: string;
      };

      if (data.configured === false) {
        setConfigured(false);
        setError(data.message ?? "Konfigurasi keamanan admin belum diatur.");
        setChallenge(null);
        return;
      }

      if (res.ok && data.ok && data.token && data.question) {
        setConfigured(true);
        setChallenge({ token: data.token, question: data.question });
      } else {
        setError(data.message ?? "Gagal memuat verifikasi keamanan.");
      }
    } catch {
      setError("Tidak dapat terhubung ke server verifikasi.");
    } finally {
      setLoadingChallenge(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenge();
  }, [loadChallenge]);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || lockSeconds > 0 || !configured) return;

    const cleanPin = pin.trim();
    if (!username.trim() || !password) {
      setError("Email/ID Admin dan password wajib diisi.");
      return;
    }
    if (!/^\d{6}$/.test(cleanPin)) {
      setError("Masukkan PIN otorisasi 6 digit secara lengkap.");
      return;
    }
    if (!challenge?.token || !challengeAnswer.trim()) {
      setError("Selesaikan verifikasi keamanan terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          pin: cleanPin,
          challengeToken: challenge.token,
          challengeAnswer: challengeAnswer.trim(),
          honeypot,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        redirectTo?: string;
        locked?: boolean;
        retryAfterSeconds?: number;
        message?: string;
      };

      if (!res.ok || !data.ok) {
        if (data.locked && data.retryAfterSeconds) {
          setLockSeconds(data.retryAfterSeconds);
        }
        setError(data.message ?? "Autentikasi gagal.");
        setPin("");
        await loadChallenge();
        return;
      }

      router.replace(data.redirectTo ?? "/admin");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan saat verifikasi.");
      await loadChallenge();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card rounded-2xl p-6 sm:p-8 theme-transition shadow-lg"
      noValidate
    >
      {/* Honeypot anti-bot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="admin-website">Website</label>
        <input
          id="admin-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div
        className="mb-6 pb-4"
        style={{ borderBottom: "1px solid var(--surface-border)" }}
      >
        <h2
          className="text-lg font-bold tracking-tight sm:text-xl"
          style={{ color: "var(--text-primary)" }}
        >
          Verifikasi Akses Administrator
        </h2>
        <p
          className="mt-1 text-xs sm:text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Masukkan ID Admin, password, PIN otorisasi 6 digit, dan verifikasi
          keamanan.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="admin-username"
            className="block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Email / ID Admin
          </label>
          <input
            id="admin-username"
            type="text"
            autoComplete="username"
            required
            disabled={!configured || lockSeconds > 0 || submitting}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="bikinin.agency@gmail.com"
            className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-current/25 disabled:opacity-50"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="cursor-pointer text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: "var(--text-secondary)" }}
            >
              {showPassword ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={!configured || lockSeconds > 0 || submitting}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="mt-2 w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-current/25 disabled:opacity-50"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="admin-pin"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              PIN Otorisasi (6 Digit)
            </label>
            <button
              type="button"
              onClick={() => setShowPin((prev) => !prev)}
              className="cursor-pointer text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: "var(--text-secondary)" }}
            >
              {showPin ? "Sembunyikan PIN" : "Lihat PIN"}
            </button>
          </div>

          <input
            id="admin-pin"
            type={showPin ? "text" : "password"}
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            autoComplete="one-time-code"
            required
            disabled={!configured || lockSeconds > 0 || submitting}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="••••••"
            className="mt-2 w-full rounded-xl px-4 py-3 text-center font-mono text-lg font-bold tracking-[0.55em] outline-none transition-shadow focus:ring-2 focus:ring-current/30 disabled:opacity-50"
            style={{
              backgroundColor: "var(--surface-glass)",
              border: "1px solid var(--surface-border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="admin-challenge"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Verifikasi Anti-Bot (Kalkulus / Diskrit)
            </label>
            <button
              type="button"
              onClick={() => void loadChallenge()}
              disabled={loadingChallenge || submitting}
              className="cursor-pointer text-xs font-medium transition-opacity hover:opacity-80 disabled:opacity-50"
              style={{ color: "var(--text-secondary)" }}
            >
              {loadingChallenge ? "Memuat..." : "Muat Ulang"}
            </button>
          </div>

          <div className="mt-2 space-y-2.5">
            <div
              className="w-full rounded-xl px-4 py-2.5 text-center font-mono text-sm font-bold tracking-wide select-none"
              style={{
                backgroundColor: "var(--surface-glass)",
                border: "1px solid var(--surface-border)",
                color: "var(--text-primary)",
              }}
            >
              {challenge?.question ?? "Memuat soal..."}
            </div>
            <input
              id="admin-challenge"
              type="text"
              inputMode="numeric"
              required
              disabled={!configured || lockSeconds > 0 || submitting || !challenge}
              value={challengeAnswer}
              onChange={(e) => setChallengeAnswer(e.target.value.replace(/[^\d-]/g, ""))}
              placeholder="Masukkan jawaban bilangan bulat"
              className="w-full rounded-xl px-4 py-2.5 font-mono text-sm outline-none transition-shadow focus:ring-2 focus:ring-current/25 disabled:opacity-50"
              style={{
                backgroundColor: "var(--surface-glass)",
                border: "1px solid var(--surface-border)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl px-4 py-3 text-xs font-medium leading-relaxed sm:text-sm"
          style={{
            backgroundColor: "rgba(225, 29, 72, 0.14)",
            border: "1px solid rgba(225, 29, 72, 0.45)",
            color: "var(--text-primary)",
          }}
        >
          {error}
        </div>
      )}

      {lockSeconds > 0 && (
        <p
          className="mt-3 text-xs font-mono font-semibold"
          style={{ color: "var(--accent-trace)" }}
        >
          Kunci keamanan aktif: {lockSeconds} detik tersisa
        </p>
      )}

      <button
        type="submit"
        disabled={!configured || lockSeconds > 0 || submitting || loadingChallenge}
        className="btn-press mt-6 inline-flex w-full cursor-pointer items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
        style={{
          backgroundColor: "var(--cta-bg)",
          color: "var(--cta-text)",
        }}
      >
        {submitting ? "Memverifikasi..." : "Masuk ke Panel Admin"}
      </button>
    </form>
  );
}
