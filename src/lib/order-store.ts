import { promises as fs } from "node:fs";
import path from "node:path";
import { isSupabaseEnabled, supabaseRest } from "@/lib/supabase-rest";

export type OrderStatus = "baru" | "diproses" | "selesai";

export interface OrderRecord {
  id: string;
  name: string;
  email?: string;
  whatsapp?: string;
  contact: string;
  category: string;
  deadline: string;
  brief: string;
  status: OrderStatus;
  createdAt: string;
}

interface SupabaseOrderRow {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  contact: string;
  category: string;
  deadline: string;
  brief: string;
  status: OrderStatus;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const CACHE_TTL_MS = 60 * 1000; // 1 menit RAM cache untuk daftar order admin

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
    category: row.category || "umum",
    deadline: row.deadline || "-",
    brief: row.brief,
    status: row.status,
    createdAt: row.created_at,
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
    const data = Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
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

export async function addOrder(
  input: Omit<OrderRecord, "id" | "status" | "createdAt">
): Promise<OrderRecord> {
  const record: OrderRecord = {
    ...input,
    id: `ord-${Date.now().toString(36)}`,
    status: "baru",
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
        category: record.category,
        deadline: record.deadline,
        brief: record.brief,
        status: record.status,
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

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<OrderRecord | null> {
  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabaseOrderRow[]>(
      `orders?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        prefer: "return=representation",
        body: { status },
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
  orders[index] = { ...orders[index], status };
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
