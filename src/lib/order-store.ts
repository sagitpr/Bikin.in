import { promises as fs } from "node:fs";
import path from "node:path";
import { isSupabaseEnabled, supabaseRest } from "@/lib/supabase-rest";

export type OrderStatus = "baru" | "diproses" | "selesai";
export type OrderServiceType = "tugas" | "proyek" | "konsultasi";
export type PaymentStatus = "belum_bayar" | "dp" | "lunas";

export interface OrderRecord {
  id: string;
  name: string;
  email?: string;
  whatsapp?: string;
  contact: string;
  serviceType: OrderServiceType;
  category: string;
  deadline: string;
  brief: string;
  status: OrderStatus;
  agreedPrice: number;
  dpAmount: number;
  paymentStatus: PaymentStatus;
  workSummary: string;
  assignedTo: string;
  createdAt: string;
}

interface SupabaseOrderRow {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  contact: string;
  service_type?: OrderServiceType;
  category: string;
  deadline: string;
  brief: string;
  status: OrderStatus;
  agreed_price?: number;
  dp_amount?: number;
  payment_status?: PaymentStatus;
  work_summary?: string;
  assigned_to?: string;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const CACHE_TTL_MS = 60 * 1000;

let memoryCache: { data: OrderRecord[]; expiresAt: number } | null = null;

function mapRowToOrder(row: SupabaseOrderRow): OrderRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email || undefined,
    whatsapp: row.whatsapp || undefined,
    contact:
      row.contact ||
      [row.email, row.whatsapp].filter(Boolean).join(" / "),
    serviceType: row.service_type || "tugas",
    category: row.category || "umum",
    deadline: row.deadline || "-",
    brief: row.brief,
    status: row.status,
    agreedPrice: Number(row.agreed_price ?? 0),
    dpAmount: Number(row.dp_amount ?? 0),
    paymentStatus: row.payment_status || "belum_bayar",
    workSummary: row.work_summary || "",
    assignedTo: row.assigned_to || "",
    createdAt: row.created_at,
  };
}

function normalizeLocalOrder(raw: Partial<OrderRecord>): OrderRecord {
  return {
    id: raw.id || `ord-${Date.now().toString(36)}`,
    name: raw.name || "",
    email: raw.email,
    whatsapp: raw.whatsapp,
    contact: raw.contact || [raw.email, raw.whatsapp].filter(Boolean).join(" / "),
    serviceType: raw.serviceType || "tugas",
    category: raw.category || "umum",
    deadline: raw.deadline || "-",
    brief: raw.brief || "",
    status: raw.status || "baru",
    agreedPrice: Number(raw.agreedPrice ?? 0),
    dpAmount: Number(raw.dpAmount ?? 0),
    paymentStatus: raw.paymentStatus || "belum_bayar",
    workSummary: raw.workSummary || "",
    assignedTo: raw.assignedTo || "",
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

async function ensureOrdersFile(): Promise<void> {
  try {
    await fs.access(ORDERS_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ORDERS_FILE, "[]", "utf-8");
  }
}

export async function getOrders(): Promise<OrderRecord[]> {
  const now = Date.now();
  if (memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.data;
  }

  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabaseOrderRow[]>(
      "orders?select=*&order=created_at.desc"
    );
    if (res.ok && Array.isArray(res.data)) {
      const mapped = res.data.map(mapRowToOrder);
      memoryCache = { data: mapped, expiresAt: now + CACHE_TTL_MS };
      return mapped;
    }
  }

  try {
    await ensureOrdersFile();
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    const data = Array.isArray(parsed)
      ? parsed.map((item) => normalizeLocalOrder(item as Partial<OrderRecord>))
      : [];
    memoryCache = { data, expiresAt: now + CACHE_TTL_MS };
    return data;
  } catch {
    return [];
  }
}

export async function saveOrders(orders: OrderRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  memoryCache = { data: orders, expiresAt: Date.now() + CACHE_TTL_MS };
}

export async function addOrder(input: {
  name: string;
  email?: string;
  whatsapp?: string;
  contact: string;
  serviceType?: OrderServiceType;
  category: string;
  deadline: string;
  brief: string;
  agreedPrice?: number;
  dpAmount?: number;
  paymentStatus?: PaymentStatus;
  workSummary?: string;
  assignedTo?: string;
}): Promise<OrderRecord> {
  const record: OrderRecord = {
    id: `ord-${Date.now().toString(36)}`,
    name: input.name,
    email: input.email,
    whatsapp: input.whatsapp,
    contact: input.contact,
    serviceType: input.serviceType ?? "tugas",
    category: input.category || "umum",
    deadline: input.deadline || "-",
    brief: input.brief,
    status: "baru",
    agreedPrice: Math.max(0, Number(input.agreedPrice ?? 0)),
    dpAmount: Math.max(0, Number(input.dpAmount ?? 0)),
    paymentStatus: input.paymentStatus ?? "belum_bayar",
    workSummary: input.workSummary ?? "",
    assignedTo: input.assignedTo ?? "",
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabaseOrderRow[]>("orders", {
      method: "POST",
      prefer: "return=representation",
      body: {
        id: record.id,
        name: record.name,
        email: record.email ?? "",
        whatsapp: record.whatsapp ?? "",
        contact: record.contact,
        service_type: record.serviceType,
        category: record.category,
        deadline: record.deadline,
        brief: record.brief,
        status: record.status,
        agreed_price: record.agreedPrice,
        dp_amount: record.dpAmount,
        payment_status: record.paymentStatus,
        work_summary: record.workSummary,
        assigned_to: record.assignedTo,
        created_at: record.createdAt,
      },
    });
    if (res.ok) {
      memoryCache = null;
      return record;
    }
  }

  const orders = await getOrders();
  await saveOrders([record, ...orders]);
  return record;
}

export async function updateOrderDetails(
  id: string,
  patch: Partial<Omit<OrderRecord, "id" | "createdAt">>
): Promise<OrderRecord | null> {
  if (isSupabaseEnabled()) {
    const payload: Record<string, unknown> = {};
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.serviceType !== undefined) payload.service_type = patch.serviceType;
    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.deadline !== undefined) payload.deadline = patch.deadline;
    if (patch.agreedPrice !== undefined)
      payload.agreed_price = Math.max(0, Number(patch.agreedPrice));
    if (patch.dpAmount !== undefined)
      payload.dp_amount = Math.max(0, Number(patch.dpAmount));
    if (patch.paymentStatus !== undefined)
      payload.payment_status = patch.paymentStatus;
    if (patch.workSummary !== undefined) payload.work_summary = patch.workSummary;
    if (patch.assignedTo !== undefined) payload.assigned_to = patch.assignedTo;

    const res = await supabaseRest<SupabaseOrderRow[]>(
      `orders?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        prefer: "return=representation",
        body: payload,
      }
    );
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      memoryCache = null;
      return mapRowToOrder(res.data[0]);
    }
    return null;
  }

  const orders = await getOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  orders[index] = {
    ...orders[index],
    ...patch,
    id,
  };
  await saveOrders(orders);
  return orders[index];
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabaseOrderRow[]>(
      `orders?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        prefer: "return=representation",
      }
    );
    if (res.ok) {
      memoryCache = null;
      return Array.isArray(res.data) ? res.data.length > 0 : true;
    }
    return false;
  }

  const orders = await getOrders();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) return false;
  await saveOrders(filtered);
  return true;
}
