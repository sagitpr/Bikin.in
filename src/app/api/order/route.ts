import { NextResponse } from "next/server";
import { addOrder } from "@/lib/order-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      contact?: string;
      category?: string;
      deadline?: string;
      brief?: string;
    };

    if (!body.name?.trim() || !body.contact?.trim() || !body.brief?.trim()) {
      return NextResponse.json(
        { ok: false, message: "Nama, kontak, dan brief wajib diisi." },
        { status: 400 }
      );
    }

    const order = await addOrder({
      name: body.name.trim(),
      contact: body.contact.trim(),
      category: body.category?.trim() || "Umum",
      deadline: body.deadline?.trim() || "-",
      brief: body.brief.trim(),
    });

    return NextResponse.json({
      ok: true,
      id: order.id,
      receivedAt: order.createdAt,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
