import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  addPricingTier,
  deletePricingTier,
  getPricingTiers,
  updatePricingTier,
} from "@/lib/pricing-store";

interface PricingPayload {
  id?: string;
  name?: string;
  subtitle?: string;
  priceLabel?: string;
  originalPriceLabel?: string;
  discountBadge?: string;
  features?: string[];
  highlighted?: boolean;
}

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  const tiers = await getPricingTiers();
  return NextResponse.json({ ok: true, tiers });
}

export async function PUT(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as PricingPayload;
    const id = body.id?.trim();
    const name = body.name?.trim();
    const subtitle = body.subtitle?.trim();
    const priceLabel = body.priceLabel?.trim();

    if (!id || !name || !subtitle || !priceLabel) {
      return NextResponse.json(
        { ok: false, message: "ID, nama, subjudul, dan harga wajib diisi." },
        { status: 400 }
      );
    }

    const features = Array.isArray(body.features)
      ? body.features.map((f) => f.trim()).filter(Boolean)
      : [];

    const updated = await updatePricingTier(id, {
      name,
      subtitle,
      priceLabel,
      originalPriceLabel: body.originalPriceLabel?.trim() || undefined,
      discountBadge: body.discountBadge?.trim() || undefined,
      features,
      highlighted: Boolean(body.highlighted),
    });

    if (!updated) {
      return NextResponse.json(
        { ok: false, message: "Paket layanan tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    revalidatePath("/harga");
    return NextResponse.json({ ok: true, tier: updated });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal memperbarui paket layanan." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as PricingPayload;
    const name = body.name?.trim();
    const subtitle = body.subtitle?.trim();
    const priceLabel = body.priceLabel?.trim();

    if (!name || !subtitle || !priceLabel) {
      return NextResponse.json(
        { ok: false, message: "Nama, subjudul, dan harga wajib diisi." },
        { status: 400 }
      );
    }

    const features = Array.isArray(body.features)
      ? body.features.map((f) => f.trim()).filter(Boolean)
      : [];

    const tier = await addPricingTier({
      name,
      subtitle,
      priceLabel,
      originalPriceLabel: body.originalPriceLabel?.trim() || undefined,
      discountBadge: body.discountBadge?.trim() || undefined,
      features,
      highlighted: Boolean(body.highlighted),
    });

    revalidatePath("/");
    revalidatePath("/harga");
    return NextResponse.json({ ok: true, tier }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal menambahkan paket layanan." },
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

    const deleted = await deletePricingTier(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, message: "Paket tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    revalidatePath("/harga");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal menghapus paket layanan." },
      { status: 500 }
    );
  }
}
