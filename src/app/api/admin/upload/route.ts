import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSupabaseConfig } from "@/lib/supabase-rest";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "projects");
const ALLOWED_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const STORAGE_BUCKET = "project-images";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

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
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const supabase = getSupabaseConfig();
    if (supabase.enabled) {
      const headers: Record<string, string> = {
        apikey: supabase.secretKey,
        "Content-Type": MIME_BY_EXT[ext] ?? "application/octet-stream",
        "x-upsert": "true",
      };
      if (!supabase.secretKey.startsWith("sb_")) {
        headers["Authorization"] = `Bearer ${supabase.secretKey}`;
      }

      const uploadRes = await fetch(
        `${supabase.url}/storage/v1/object/${STORAGE_BUCKET}/${fileName}`,
        {
          method: "POST",
          headers,
          body: buffer,
        }
      );

      if (uploadRes.ok) {
        return NextResponse.json({
          ok: true,
          url: `${supabase.url}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`,
          storage: "supabase",
        });
      }
    }

    // Fallback lokal (dev)
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, fileName), buffer);

    return NextResponse.json({
      ok: true,
      url: `/uploads/projects/${fileName}`,
      storage: "local",
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal mengunggah gambar." },
      { status: 500 }
    );
  }
}
