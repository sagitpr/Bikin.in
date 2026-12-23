<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/assets/logo/Bikin%20In%20Logo%20White.svg" />
  <source media="(prefers-color-scheme: light)" srcset="public/assets/logo/Bikin%20In%20Logo%20Blue.svg" />
  <img alt="Logo bikin.in" src="public/assets/logo/Bikin%20In%20Logo%20Blue.svg" width="220" />
</picture>

# bikin.in

**Agency Konsultan & Eksekusi Project Digital**

Platform web modern untuk layanan konsultasi bisnis, teknologi, AI/Data, IoT, dan eksekusi tugas terstruktur—dibangun dengan Next.js App Router, WebGL2/Canvas motion UI, arsitektur SEO/AEO-first, dan gerbang admin berlapis.

[![Next.js](https://img.shields.io/badge/Next.js-15.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Motion](https://img.shields.io/badge/Motion-12-FF4154?style=for-the-badge&logo=framer&logoColor=white)](https://motion.dev/)

[Fitur Utama](#-fitur-utama) · [Arsitektur & Keamanan](#-arsitektur--keamanan-admin) · [Struktur Proyek](#-struktur-proyek) · [Quick Start](#-quick-start) · [Environment](#-environment-variables)

</div>

---

## Ringkasan

**bikin.in** menggabungkan landing page berkinerja tinggi, katalog layanan multi-kategori dengan studi kasus nyata (*Tugas & Riset* maupun *Implementasi Bisnis*), formulir brief konsultasi, serta panel admin internal untuk mengelola showcase portofolio dan paket harga secara dinamis.

Seluruh antarmuka mendukung **Dual Theme (`blue` & `white`)** berbasis cookie SSR tanpa *flash of unstyled content*, lengkap dengan efek interaktif WebGL2/Canvas yang tetap menghormati `prefers-reduced-motion`.

---

## Fitur Utama

### 1. Katalog Layanan & Halaman Detail Problem-Solution
Tujuh kategori layanan utama dengan halaman detail (`/layanan/[slug]`) yang memaparkan kendala nyata pengguna, contoh penerapan (*Tugas & Riset* serta *Implementasi Bisnis*), alur kerja, deliverable, dan FAQ spesifik:
- **Makalah & Dokumen** — Penyusunan makalah, esai, review literatur, proposal bisnis, hingga laporan proyek.
- **Web Development** — Website profil bisnis, landing page, sistem informasi, hingga web app custom.
- **UI/UX Design** — User flow, wireframe, design system, dan prototype interaktif Figma.
- **Mobile Apps** — Aplikasi Android & iOS lintas platform (Flutter / React Native).
- **Machine Learning** — Model prediksi, klasifikasi, NLP, dan computer vision siap evaluasi/API.
- **Data Science** — Pembersihan data, eksplorasi statistik (EDA), dan dashboard analitik bisnis.
- **IoT Project** — Sistem mikrokontroler (ESP32/Arduino), sensor, aktuator, dan monitoring (termasuk skenario lapangan seperti peternakan, pertanian, dan gudang).

### 2. Visual Motion & Interaksi 120fps-Ready
- **WebGL2 & Canvas Effects**: `Antigravity` particle field, `LiquidDrag` showcase slider, `TechText` interactive headline dengan SSR fallback instan, `CurvedLoop` marquee, `PixelCard`, dan `SplashCursor`.
- **GPU-Composited Scroll**: `SmoothReveal` (`opacity` + `translateY`) dan `ScrollProgress` (`useSpring` + `scaleX`) yang ringan saat di-scroll tanpa membajak inersia native browser.
- **Dual Theme SSR**: Tema `blue` (default) dan `white` disimpan di cookie `bikin_theme` dan dirender langsung di `RootLayout`.

### 3. Arsitektur SEO & AEO (*Answer Engine Optimization*)
- **Structured Data JSON-LD** (`src/lib/seo.ts`): `Organization`, `Service`, `ContactPage`, `BreadcrumbList`, dan `FAQPage`.
- **Crawler & AI Bot Control** (`src/app/robots.ts` & `src/app/sitemap.ts`): Aturan terstruktur untuk `Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, dan `Google-Extended`, serta pemblokiran total terhadap rute privat (`/admin/`, `/api/`, `/login`).

### 4. Gerbang Admin Terproteksi Berlapis
- **Stealth Routing (`404` by default)**: Rute `/login` dan `/admin` tanpa sesi valid langsung mengembalikan `404 Not Found`.
- **Secret Path + Knock Key**: Halaman login hanya terbuka melalui `ADMIN_LOGIN_PATH?access=ADMIN_ACCESS_KEY` dengan *gate cookie* `HttpOnly` bertanda tangan HMAC.
- **Otorisasi 3 Faktor**: ID Admin (`ADMIN_USERNAME`), Password (`ADMIN_PASSWORD`), dan **PIN Otorisasi 6 Digit** (`ADMIN_PIN`) yang diverifikasi secara *constant-time*.
- **Pertahanan Anti-Bot & Brute-Force**: Signed challenge kriptografi sekali pakai (*single-use nonce*), minimum waktu interaksi manusia (`1200ms`), honeypot trap, validasi same-origin, dan lockout otomatis 15 menit setelah 5 kali gagal.

---

## Arsitektur & Keamanan Admin

```mermaid
flowchart LR
    A["Request ke /login atau /admin"] -->|Tanpa Gate / Session| B["404 Not Found"]
    C["ADMIN_LOGIN_PATH?access=KEY"] --> D{"Validasi Access Key"}
    D -->|Salah| B
    D -->|Benar| E["Set Cookie bikin_admin_gate (HttpOnly)"]
    E --> F["Form Login: ID + Password + PIN 6-Digit + Challenge"]
    F --> G{"POST /api/admin/auth/login"}
    G -->|Bot / Salah > 5x| H["429 Lockout 15 Menit"]
    G -->|Valid| I["Set Cookie bikin_admin_session (HMAC-SHA256 + UA Binding)"]
    I --> J["Akses /admin & /api/admin/*"]
```

---

## Tech Stack

| Kategori | Teknologi | Versi |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `^15.1.0` |
| **UI Library** | React & React DOM | `^19.0.0` |
| **Bahasa** | TypeScript | `^5.7.0` |
| **Styling** | Tailwind CSS + PostCSS | `^4.0.0` |
| **Animasi** | Motion (`motion/react`) | `^12.0.0` |
| **Grafis & Efek** | WebGL2 + HTML5 Canvas | Native API |
| **Keamanan** | Web Crypto (`HMAC-SHA256`) + Edge Middleware | Native API |

---

## Struktur Proyek

```text
src/
├── app/
│   ├── (marketing)/          # Halaman publik (layanan, detail layanan, order/kontak, dll.)
│   ├── admin/                # Panel admin (dilindungi requireAdminSession)
│   ├── api/
│   │   ├── admin/            # Endpoint manajemen & auth (challenge, login, logout, upload)
│   │   └── order/            # Endpoint pengiriman brief konsultasi
│   ├── login/                # Gerbang login (hanya diakses via rewrite middleware)
│   ├── globals.css           # Theme tokens (blue/white), glassmorphism, & transisi
│   ├── layout.tsx            # RootLayout SSR theme, Navbar, Footer, ScrollProgress
│   ├── page.tsx              # Landing page utama
│   ├── robots.ts             # Konfigurasi crawler & AI search bots
│   └── sitemap.ts            # Sitemap dinamis layanan & halaman publik
├── components/
│   ├── admin/                # Manager proyek showcase, pricing, & tombol logout
│   ├── auth/                 # Form login 3-faktor + input PIN 6 digit
│   ├── layout/               # Navbar, MobileNav, MobileGlassDock, Footer
│   ├── providers/            # ThemeProvider (blue/white)
│   ├── sections/             # Hero, WhyUs, Services, Portfolio, Workflow, Pricing, FAQ, OrderForm
│   ├── seo/                  # Komponen JsonLd
│   └── ui/                   # Antigravity, LiquidDrag, TechText, PixelCard, CurvedLoop, SmoothReveal
├── config/                   # Konfigurasi situs & kontak (site.ts)
├── data/                     # Data layanan, FAQ, portofolio, & paket harga
├── lib/                      # Auth HMAC, rate limiter, SEO builders, & store helpers
├── types/                    # TypeScript interfaces
└── middleware.ts             # Stealth routing, gate validation, & security headers
```

---

## Quick Start

### 1. Clone Repository
```bash
git clone https://github.com/sagitpr/Bikin.in.git
cd Bikin.in
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Konfigurasi Environment
Salin `.env.example` menjadi `.env.local` dan sesuaikan seluruh nilainya:
```bash
cp .env.example .env.local
```

### 4. Jalankan Development Server
```bash
npm run dev
```
Buka `http://localhost:3000` di browser Anda.

### 5. Build & Lint
```bash
npm run lint
npm run build
npm run start
```

---

## Environment Variables

| Variabel | Wajib | Deskripsi |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SITE_URL` | Opsional | URL canonical produksi (default: `https://bikin.in`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Opsional | Nomor WhatsApp resmi tanpa `+` (contoh: `6281234567890`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Opsional | Email kontak resmi |
| `ADMIN_LOGIN_PATH` | Ya (Admin) | Path rahasia untuk gerbang login (minimal 6 karakter, bukan `/login`) |
| `ADMIN_ACCESS_KEY` | Ya (Admin) | Kunci akses parameter `?access=...` (minimal 12 karakter) |
| `ADMIN_USERNAME` | Ya (Admin) | ID Administrator |
| `ADMIN_PASSWORD` | Ya (Admin) | Password Administrator (minimal 8 karakter) |
| `ADMIN_PIN` | Ya (Admin) | PIN otorisasi tepat **6 digit angka** |
| `ADMIN_AUTH_SECRET` | Ya (Admin) | Secret acak untuk HMAC-SHA256 (minimal 24 karakter) |

> **Catatan Keamanan:** Jangan pernah menaruh kredensial `.env.local` ke repository. File `.env*` sudah dikecualikan di `.gitignore`.

---

<div align="center">
  Dibangun untuk eksekusi cepat, rapi, dan terukur bersama <strong>bikin.in</strong>.
</div>
