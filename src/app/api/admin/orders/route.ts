import { NextResponse } from "next/server";
import {
  deleteOrder,
  getOrders,
  updateOrderStatus,
  type OrderStatus,
} from "@/lib/order-store";

const VALID_STATUSES = new Set<OrderStatus>(["baru", "diproses", "selesai"]);

export async function GET() {
  const orders = await getOrders();
  return NextResponse.json({ ok: true, orders });
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: OrderStatus;
    };
    const id = body.id?.trim();
    const status = body.status;

    if (!id || !status || !VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { ok: false, message: "ID dan status valid wajib diisi." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { ok: false, message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, order: updated });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json(
        { ok: false, message: "Parameter id wajib diisi." },
        { status: 400 }
      );
    }

    const deleted = await deleteOrder(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal menghapus pesanan." },
      { status: 500 }
    );
  }
}
