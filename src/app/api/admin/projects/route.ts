import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  addPortfolioProject,
  deletePortfolioProject,
  getPortfolioProjects,
  updatePortfolioProject,
} from "@/lib/portfolio-store";

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  const projects = await getPortfolioProjects();
  return NextResponse.json({ ok: true, projects });
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      title?: string;
      category?: string;
      summary?: string;
      image?: string;
      alt?: string;
      imageScale?: number;
    };

    const title = body.title?.trim();
    const category = body.category?.trim();
    const summary = body.summary?.trim();
    const image = body.image?.trim();

    if (!title || !category || !summary || !image) {
      return NextResponse.json(
        {
          ok: false,
          message: "Judul, kategori, ringkasan, dan gambar wajib diisi.",
        },
        { status: 400 }
      );
    }

    const project = await addPortfolioProject({
      title,
      category,
      summary,
      image,
      alt: body.alt?.trim() || `${title} — ${category}`,
      imageScale:
        typeof body.imageScale === "number" && body.imageScale > 0
          ? body.imageScale
          : 1.08,
    });

    revalidatePath("/");
    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal menyimpan data proyek." },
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
      title?: string;
      category?: string;
      summary?: string;
      image?: string;
      alt?: string;
    };

    const id = body.id?.trim();
    const title = body.title?.trim();
    const category = body.category?.trim();
    const summary = body.summary?.trim();
    const image = body.image?.trim();

    if (!id || !title || !category || !summary || !image) {
      return NextResponse.json(
        {
          ok: false,
          message: "ID, judul, kategori, ringkasan, dan gambar wajib diisi.",
        },
        { status: 400 }
      );
    }

    const project = await updatePortfolioProject(id, {
      title,
      category,
      summary,
      image,
      alt: body.alt?.trim() || `${title} — ${category}`,
    });

    if (!project) {
      return NextResponse.json(
        { ok: false, message: "Proyek tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true, project });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal memperbarui data proyek." },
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

    const deleted = await deletePortfolioProject(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, message: "Proyek tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal menghapus proyek." },
      { status: 500 }
    );
  }
}
