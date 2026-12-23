import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "projects");
const ALLOWED_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Ukuran gambar maksimal 5 MB." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Format harus PNG, JPG, JPEG, WEBP, atau SVG.",
        },
        { status: 400 }
      );
    }

    const baseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const fileName = `${Date.now()}-${baseName || "project"}${ext}`;

    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(path.join(UPLOAD_DIR, fileName), Buffer.from(arrayBuffer));

    return NextResponse.json({
      ok: true,
      url: `/uploads/projects/${fileName}`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal mengunggah gambar." },
      { status: 500 }
    );
  }
}
