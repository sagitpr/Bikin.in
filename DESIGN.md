# DESIGN.md — bikin.in Design System & Dual-Theme Spec

Dokumen ini mengacu pada **bikin.in System Blueprint & Architecture Documentation** sebagai acuan desain visual, sistem dua tema (*dual-theme*), aturan anti-FOUC, dan inventaris aset SVG yang akan dibangun.

---

## 1. Sistem Dual-Theme (Header Switcher)

Website **bikin.in** memiliki dua tema yang dapat diganti langsung dari toggle di Header, merambat (*cascade*) ke seluruh komponen, dan persisten lintas halaman tanpa kedipan (**zero FOUC**).

### Perbandingan Dua Tema

| Elemen Desain | Tema `blue` (Default / Brand) | Tema `white` (Clean / Minimal) |
| :--- | :--- | :--- |
| **Logo Header & Footer** | Logo `bikin.in` **putih** di atas aksen biru cobalt | Logo `bikin.in` **hitam** di atas permukaan putih |
| **Background Utama** | Gradient biru cobalt (`#0B63D6` → `#074294`) | Putih bersih & abu sangat muda (`#FFFFFF` → `#F4F7FB`) |
| **Surface / Card** | Liquid Glass transparan biru-putih (`backdrop-blur`) | Card putih solid / soft frosted glass dengan border halus |
| **Aksen Latar Belakang** | Jalur tembaga/amber halus (`#E6A972`) + kilau kaca | Garis jaringan/sirkuit monokrom-biru tipis (`#CBD5E1`) |
| **Teks Utama & Sekunder** | Putih (`#FFFFFF`) & biru sangat muda (`#DBEAFE`) | Hitam pekat (`#0F172A`) & abu gelap (`#475569`) |
| **Tombol CTA Utama** | Putih (`#FFFFFF`) dengan teks biru (`#0A56B8`) | Hitam pekat (`#0F172A`) dengan teks putih (`#FFFFFF`) |

---

## 2. Token CSS & Propagasi Tema (`src/app/globals.css`)

```css
:root,
[data-theme="blue"] {
  --bg-page: #0a56b8;
  --bg-gradient: linear-gradient(135deg, #0b63d6 0%, #074294 100%);
  --surface-glass: rgba(255, 255, 255, 0.12);
  --surface-border: rgba(255, 255, 255, 0.25);
  --text-primary: #ffffff;
  --text-secondary: #dbeafe;
  --accent-trace: #e6a972;
  --cta-bg: #ffffff;
  --cta-text: #0a56b8;
}

[data-theme="white"] {
  --bg-page: #ffffff;
  --bg-gradient: linear-gradient(180deg, #ffffff 0%, #f4f7fb 100%);
  --surface-glass: rgba(255, 255, 255, 0.85);
  --surface-border: rgba(15, 23, 42, 0.1);
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --accent-trace: #cbd5e1;
  --cta-bg: #0f172a;
  --cta-text: #ffffff;
}
```

### Aturan Implementasi Anti-FOUC & Transisi
1. Simpan preferensi tema pada **Cookie + `localStorage`** dengan key `bikin_theme=blue|white`.
2. Baca cookie `bikin_theme` saat **Server-Side Rendering (SSR)** di `src/app/layout.tsx`, lalu langsung pasang `data-theme="blue"` atau `data-theme="white"` pada tag `<html>` sebelum HTML dikirim ke browser.
3. Gunakan satu komponen `<BrandLogo />` yang otomatis menukar varian logo (putih untuk `blue`, hitam untuk `white`).
4. Terapkan transisi halus (`transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease`) saat user menekan toggle di Header.

---

## 3. Prinsip Visual, Tipografi & Performa

- **Hero Section**: Split layout — ruang teks bersih di sisi kiri (headline, subheadline, pill kategori layanan, tombol CTA) dan visual ilustrasi/glassmorphic di sisi kanan, berpadu aksen jalur tembaga (`--accent-trace`) sesuai tema aktif.
- **Liquid Glass Discipline**: Gunakan `backdrop-filter: blur(14px)` secukupnya pada Navbar, pill kategori, dan card fitur agar scroll tetap ringan di perangkat mobile menengah.
- **Tipografi**: Gunakan satu keluarga font modern sans-serif (`Plus Jakarta Sans` atau `Inter`) via `next/font/google`.
- **Kontras Aksesibilitas**: Rasio kontras teks utama terhadap latar wajib memenuhi standar **WCAG AA (>= 4.5:1)** di tema `blue` maupun `white`.

---

## 4. Inventaris Aset & Ikon SVG (Rencana Tahap 1)

> **Catatan**: File SVG belum dibuat pada tahap dokumentasi ini. Daftar berikut menjadi spesifikasi aset yang akan dibuat di `public/`.

### A. Logo (`public/images/logos/`)
1. `logo-bikin-white.svg` — Logo `bikin.in` putih (untuk tema `blue`).
2. `logo-bikin-black.svg` — Logo `bikin.in` hitam (untuk tema `white`).
3. `favicon.svg` — Ikon kotak `in` untuk browser tab.

### B. Ikon Kategori Layanan & UI (`public/icons/`)
1. `icon-makalah-dokumen.svg` — Kategori **Makalah & Dokumen**.
2. `icon-web-development.svg` — Kategori **Web Development**.
3. `icon-ui-ux-design.svg` — Kategori **UI/UX Design**.
4. `icon-iot-project.svg` — Kategori **IoT Project**.
5. `icon-theme-blue.svg` & `icon-theme-white.svg` — Ikon untuk Header Theme Switcher.
6. `icon-whatsapp.svg` — Ikon CTA konsultasi cepat.
