-- ============================================================================
-- bikin.in — Supabase Database Schema (PostgreSQL)
-- Jalankan seluruh script ini di: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Orders / Brief Klien & Laporan Keuangan
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  service_type TEXT NOT NULL DEFAULT 'tugas' CHECK (service_type IN ('tugas', 'proyek', 'konsultasi')),
  category TEXT NOT NULL DEFAULT 'umum',
  deadline TEXT NOT NULL DEFAULT '-',
  brief TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'baru' CHECK (status IN ('baru', 'diproses', 'selesai')),
  agreed_price BIGINT NOT NULL DEFAULT 0,
  dp_amount BIGINT NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'belum_bayar' CHECK (payment_status IN ('belum_bayar', 'dp', 'lunas')),
  work_summary TEXT NOT NULL DEFAULT '',
  assigned_to TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migrasi aman jika tabel orders sudah dibuat sebelumnya
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS service_type TEXT NOT NULL DEFAULT 'tugas';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS agreed_price BIGINT NOT NULL DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS dp_amount BIGINT NOT NULL DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'belum_bayar';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS work_summary TEXT NOT NULL DEFAULT '';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS assigned_to TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);

-- 2. Showcase Portofolio Proyek
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  image TEXT NOT NULL,
  image_scale DOUBLE PRECISION NOT NULL DEFAULT 1.08,
  alt TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_sort ON public.portfolio_projects (sort_order ASC, created_at DESC);

-- 3. Paket Harga (Pricing Tiers)
CREATE TABLE IF NOT EXISTS public.pricing_tiers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  price_label TEXT NOT NULL,
  original_price_label TEXT,
  discount_badge TEXT,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlighted BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pricing_sort ON public.pricing_tiers (sort_order ASC);

-- 4. Pengaturan Situs (Single Row)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Rate Limit & Lockout Login Admin (Anti Brute-Force)
CREATE TABLE IF NOT EXISTS public.admin_login_attempts (
  client_key TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  first_failure_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_until TIMESTAMPTZ
);

-- 6. Single-Use Challenge Nonce (Anti Replay & Bot)
CREATE TABLE IF NOT EXISTS public.admin_auth_nonces (
  nonce TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_admin_nonces_exp ON public.admin_auth_nonces (expires_at);

-- 7. Audit Log Keamanan Admin
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  event_type TEXT NOT NULL,
  client_ip TEXT,
  user_agent TEXT,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON public.admin_audit_logs (created_at DESC);

-- 8. Live Chat Messages (Real-time WebSocket + Persistensi)
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL,
  sender TEXT NOT NULL CHECK (sender IN ('client', 'admin')),
  sender_name TEXT NOT NULL DEFAULT 'Pengunjung',
  service_slug TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_room_created ON public.chat_messages (room_id, created_at ASC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS): DENY ALL UNTUK PUBLIC / ANON / AUTHENTICATED
-- Seluruh akses hanya dilakukan dari server Next.js via SUPABASE_SECRET_KEY
-- ============================================================================
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_auth_nonces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
