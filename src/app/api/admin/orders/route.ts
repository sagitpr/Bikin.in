import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  addOrder,
  deleteOrder,
  getOrders,
  updateOrderDetails,
  type OrderServiceType,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/order-store";

const VALID_STATUSES = new Set<OrderStatus>(["baru", "diproses", "selesai"]);
const VALID_TYPES = new Set<OrderServiceType>(["tugas", "proyek", "konsultasi"]);
const VALID_PAYMENTS = new Set<PaymentStatus>(["belum_bayar", "dp", "lunas"]);

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  const orders = await getOrders();
  return NextResponse.json({ ok: true, orders });
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      whatsapp?: string;
      serviceType?: OrderServiceType;
      category?: string;
      deadline?: string;
      brief?: string;
      agreedPrice?: number;
      dpAmount?: number;
      paymentStatus?: PaymentStatus;
      workSummary?: string;
      assignedTo?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const whatsapp = body.whatsapp?.trim() ?? "";
    const brief = body.brief?.trim() ?? "";

    if (!name || (!email && !whatsapp) || !brief) {
      return NextResponse.json(
        { ok: false, message: "Nama, kontak (email/WA), dan brief wajib diisi." },
        { status: 400 }
      );
    }

    const order = await addOrder({
      name,
      email: email || undefined,
      whatsapp: whatsapp || undefined,
      contact: [email, whatsapp].filter(Boolean).join(" / "),
      serviceType:
        body.serviceType && VALID_TYPES.has(body.serviceType)
          ? body.serviceType
          : "tugas",
      category: body.category?.trim() || "umum",
      deadline: body.deadline?.trim() || "-",
      brief,
      agreedPrice: Number(body.agreedPrice ?? 0),
      dpAmount: Number(body.dpAmount ?? 0),
      paymentStatus:
        body.paymentStatus && VALID_PAYMENTS.has(body.paymentStatus)
          ? body.paymentStatus
          : "belum_bayar",
      workSummary: body.workSummary?.trim() ?? "",
      assignedTo: body.assignedTo?.trim() ?? "",
    });

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal menambahkan pesanan." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: OrderStatus;
      serviceType?: OrderServiceType;
      category?: string;
      deadline?: string;
      agreedPrice?: number;
      dpAmount?: number;
      paymentStatus?: PaymentStatus;
      workSummary?: string;
      assignedTo?: string;
    };
    const id = body.id?.trim();

    if (!id) {
      return NextResponse.json(
        { ok: false, message: "ID pesanan wajib diisi." },
        { status: 400 }
      );
    }

    if (body.status && !VALID_STATUSES.has(body.status)) {
      return NextResponse.json(
        { ok: false, message: "Status pesanan tidak valid." },
        { status: 400 }
      );
    }
    if (body.serviceType && !VALID_TYPES.has(body.serviceType)) {
      return NextResponse.json(
        { ok: false, message: "Jenis layanan tidak valid." },
        { status: 400 }
      );
    }
    if (body.paymentStatus && !VALID_PAYMENTS.has(body.paymentStatus)) {
      return NextResponse.json(
        { ok: false, message: "Status pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const updated = await updateOrderDetails(id, {
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.serviceType !== undefined ? { serviceType: body.serviceType } : {}),
      ...(body.category !== undefined ? { category: body.category.trim() } : {}),
      ...(body.deadline !== undefined ? { deadline: body.deadline.trim() } : {}),
      ...(body.agreedPrice !== undefined ? { agreedPrice: Number(body.agreedPrice) } : {}),
      ...(body.dpAmount !== undefined ? { dpAmount: Number(body.dpAmount) } : {}),
      ...(body.paymentStatus !== undefined ? { paymentStatus: body.paymentStatus } : {}),
      ...(body.workSummary !== undefined ? { workSummary: body.workSummary } : {}),
      ...(body.assignedTo !== undefined ? { assignedTo: body.assignedTo.trim() } : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { ok: false, message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, order: updated });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal memperbarui pesanan." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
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
