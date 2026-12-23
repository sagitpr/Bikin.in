"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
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
  const [pinDigits, setPinDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [showPin, setShowPin] = useState(false);
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [configured, setConfigured] = useState(true);
  const [loadingChallenge, setLoadingChallenge] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockSeconds, setLockSeconds] = useState(0);

  const pinRefs = useRef<Array<HTMLInputElement | null>>([]);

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

  const handlePinChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...pinDigits];
    next[index] = digit;
    setPinDigits(next);

    if (digit && index < 5) {
      pinRefs.current[index + 1]?.focus();
    }
  };

  const handlePinKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !pinDigits[index] && index > 0) {
      pinRefs.current[index - 1]?.focus();
    }
  };

  const handlePinPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setPinDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    pinRefs.current[focusIdx]?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || lockSeconds > 0 || !configured) return;

    const pin = pinDigits.join("");
    if (!username.trim() || !password) {
      setError("ID Admin dan password wajib diisi.");
      return;
    }
    if (!/^\d{6}$/.test(pin)) {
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
          pin,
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
        setPinDigits(["", "", "", "", "", ""]);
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
            <span
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              PIN Otorisasi (6 Digit)
            </span>
            <button
              type="button"
              onClick={() => setShowPin((prev) => !prev)}
              className="cursor-pointer text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: "var(--text-secondary)" }}
            >
              {showPin ? "Sembunyikan PIN" : "Lihat PIN"}
            </button>
          </div>

          <div className="mt-2 grid grid-cols-6 gap-2 sm:gap-3">
            {pinDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  pinRefs.current[index] = el;
                }}
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                aria-label={`Digit PIN ke-${index + 1}`}
                autoComplete="one-time-code"
                disabled={!configured || lockSeconds > 0 || submitting}
                value={digit}
                onChange={(e) => handlePinChange(index, e.target.value)}
                onKeyDown={(e) => handlePinKeyDown(index, e)}
                onPaste={handlePinPaste}
                className="h-12 w-full rounded-xl text-center font-mono text-lg font-bold outline-none transition-shadow focus:ring-2 focus:ring-current/30 disabled:opacity-50"
                style={{
                  backgroundColor: "var(--surface-glass)",
                  border: "1px solid var(--surface-border)",
                  color: "var(--text-primary)",
                }}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="admin-challenge"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              Verifikasi Anti-Bot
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

          <div className="mt-2 flex items-center gap-3">
            <div
              className="shrink-0 rounded-xl px-4 py-2.5 font-mono text-sm font-bold tracking-wider select-none"
              style={{
                backgroundColor: "var(--surface-glass)",
                border: "1px solid var(--surface-border)",
                color: "var(--text-primary)",
              }}
            >
              {challenge?.question ?? "•••"}
            </div>
            <input
              id="admin-challenge"
              type="text"
              inputMode="numeric"
              required
              disabled={!configured || lockSeconds > 0 || submitting || !challenge}
              value={challengeAnswer}
              onChange={(e) => setChallengeAnswer(e.target.value.replace(/[^\d-]/g, ""))}
              placeholder="Hasil"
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
