# PLAN.md — Rencana Pengembangan Website bikin.in

Dokumen ini merupakan roadmap implementasi bertahap berdasarkan **bikin.in System Blueprint & Architecture Documentation** dan **DESIGN.md**.

---

## Phase 1 — Foundation, Dual-Theme & Brand Website (Fokus Saat Ini)

### 1.1 Aset Logo & Ikon SVG
- [ ] Menyiapkan direktori aset `public/images/logos/` dan `public/icons/`.
- [ ] Membuat `logo-bikin-white.svg`, `logo-bikin-black.svg`, dan `favicon.svg`.
- [ ] Membuat ikon SVG kategori layanan (`makalah-dokumen`, `web-development`, `ui-ux-design`, `iot-project`), ikon theme switcher, dan ikon WhatsApp.

### 1.2 Dual-Theme Engine (Zero FOUC)
- [ ] Menerapkan CSS Custom Properties untuk `[data-theme="blue"]` dan `[data-theme="white"]` di `src/app/globals.css`.
- [ ] Mengonfigurasi `next/font/google` (`Plus Jakarta Sans`) serta pembacaan cookie `bikin_theme` di `src/app/layout.tsx` (SSR).
- [ ] Membuat `ThemeProvider` / `useTheme` (sinkronisasi Cookie + `localStorage`).
- [ ] Membuat komponen `<ThemeSwitcher />` di `Navbar` dan `<BrandLogo />` adaptif tema.

### 1.3 Halaman Publik, SEO Multi-Kategori & Intake Order
- [ ] Menyusun ulang halaman profil beranda (`HeroSection` split layout + Liquid Glass, kartu kategori layanan, alur kerja 4 langkah, testimoni, FAQ).
- [ ] Membangun halaman kategori SEO dinamis `/layanan/[slug]` (`makalah-dokumen`, `web-development`, `ui-ux-design`, `iot-project`) dengan `generateMetadata()` dan JSON-LD (`Organization`, `Service`, `FAQPage`, `BreadcrumbList`).
- [ ] Membangun halaman `/portofolio` & `/portofolio/[slug]` dengan filter kategori.
- [ ] Membangun halaman `/order` (dynamic intake form sesuai parameter `?category=...`).
- [ ] Menambahkan `src/app/sitemap.ts` dan `src/app/robots.ts` otomatis.

---

## Phase 2 — Portal Klien, Dashboard PM & Real-Time Core

### 2.1 Backend API, Database & Storage
- [ ] Setup Core REST API (Go Fiber/Chi atau Node Fastify) + PostgreSQL + Redis.
- [ ] Setup upload lampiran langsung ke Cloudflare R2 menggunakan presigned URL.

### 2.2 WebSocket Gateway & Protokol Real-Time
- [ ] Implementasi autentikasi `POST /api/ws-ticket` (one-time ticket TTL 30s) via `wss://`.
- [ ] Isolasi room (`user:{user_id}`, `project:{project_id}:client`, `project:{project_id}:internal`).
- [ ] Write-First & ACK + Optimistic UI (`client_msg_id`), reconnect `sync.resume` (`last_seq_id`), dan heartbeat 25s.

### 2.3 Portal Klien & Dashboard Admin / PM
- [ ] Portal Klien: Project Tracker (`NEW → QUOTED → PAID → IN_PROGRESS → QA → REVISION → DONE`), Live Chat, Manajemen File & Revisi, dan Invoice.
- [ ] Dashboard PM: Triage Ticket & Quote, Assign Talent, Dual-Channel Chat (`client` vs `internal`), serta CMS kategori, form brief, dan portofolio.

---

## Phase 3 — Operasional, Otomasi & Optimasi
- [ ] Integrasi Payment Gateway + verifikasi webhook via Queue Worker (Asynq / BullMQ).
- [ ] Notifikasi otomatis (Email / WhatsApp) untuk update status order dan pembayaran.
- [ ] Audit Core Web Vitals, kontras WCAG AA pada kedua tema, serta `npm run lint` & `npm run build`.
