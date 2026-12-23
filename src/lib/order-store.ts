import { promises as fs } from "node:fs";
import path from "node:path";

export type OrderStatus = "baru" | "diproses" | "selesai";

export interface OrderRecord {
  id: string;
  name: string;
  contact: string;
  category: string;
  deadline: string;
  brief: string;
  status: OrderStatus;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function ensureOrdersFile(): Promise<void> {
  try {
    await fs.access(ORDERS_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ORDERS_FILE, "[]", "utf-8");
  }
}

export async function getOrders(): Promise<OrderRecord[]> {
  try {
    await ensureOrdersFile();
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

export async function saveOrders(orders: OrderRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
}

export async function addOrder(
  input: Omit<OrderRecord, "id" | "status" | "createdAt">
): Promise<OrderRecord> {
  const orders = await getOrders();
  const record: OrderRecord = {
    ...input,
    id: `ord-${Date.now().toString(36)}`,
    status: "baru",
    createdAt: new Date().toISOString(),
  };
  await saveOrders([record, ...orders]);
  return record;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<OrderRecord | null> {
  const orders = await getOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  orders[index] = { ...orders[index], status };
  await saveOrders(orders);
  return orders[index];
}

export async function deleteOrder(id: string): Promise<boolean> {
  const orders = await getOrders();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) return false;
  await saveOrders(filtered);
  return true;
}
