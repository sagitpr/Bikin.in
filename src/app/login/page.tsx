import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getAdminGateValid, getAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";
import { FooterBackground } from "@/components/sections/FooterBackground";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false,
  },
};

const securitySpecs = [
  {
    code: "01",
    title: "Otorisasi 3 Faktor + PIN 6 Digit",
    desc: "Memerlukan ID Admin khusus, password, serta PIN otorisasi 6 digit yang diverifikasi secara constant-time di server.",
  },
  {
    code: "02",
    title: "Proteksi Anti-Bot & Rate Limit",
    desc: "Dilengkapi challenge kriptografi sekali pakai, jeda interaksi manusia, honeypot trap, serta penguncian otomatis 15 menit setelah 5 kali gagal.",
  },
  {
    code: "03",
    title: "Sesi HMAC-SHA256 Terikat Browser",
    desc: "Cookie HttpOnly SameSite=Strict ditandatangani HMAC-SHA256 dan diikat ke User-Agent sehingga kebocoran atau replay token ditolak.",
  },
];

export default async function LoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const gateValid = await getAdminGateValid();
  if (!gateValid) {
    notFound();
  }

  return (
    <section className="relative overflow-hidden py-14 sm:py-24">
      <FooterBackground />
      <div
        aria-hidden="true"
        className="hero-bg-overlay pointer-events-none absolute inset-0 theme-transition"
      />
      <div
        aria-hidden="true"
        className="footer-top-fade pointer-events-none absolute inset-x-0 top-0 h-24 theme-transition"
      />
      <div
        aria-hidden="true"
        className="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 h-24 theme-transition"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-4">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          <aside className="space-y-8 lg:col-span-5">
            <header>
              <span
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: "var(--accent-trace)" }}
              >
                Restricted Area
              </span>
              <h1
                className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: "var(--text-primary)" }}
              >
                Gerbang Masuk Admin
              </h1>
              <p
                className="mt-3 text-sm leading-relaxed sm:text-base"
                style={{ color: "var(--text-secondary)" }}
              >
                Halaman ini khusus untuk administrator{" "}
                <strong style={{ color: "var(--text-primary)" }}>
                  bikin.in
                </strong>
                . Seluruh percobaan akses diawasi dan dibatasi untuk mencegah
                akses tidak sah.
              </p>
            </header>

            <ol
              className="space-y-5 pt-6"
              style={{ borderTop: "1px solid var(--surface-border)" }}
            >
              {securitySpecs.map((item) => (
                <li key={item.code} className="flex gap-3.5">
                  <span
                    className="mt-0.5 font-mono text-xs font-bold tabular-nums"
                    style={{ color: "var(--accent-trace)" }}
                  >
                    {item.code}
                  </span>
                  <div>
                    <h2
                      className="text-sm font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {item.title}
                    </h2>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>

          <div className="lg:col-span-7">
            <AdminLoginForm />
          </div>
        </div>
      </div>
    </section>
  );
}
