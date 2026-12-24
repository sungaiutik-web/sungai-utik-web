import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { isAuthed } from "@/lib/auth";
import { createSupabaseServer, supabaseConfigured } from "@/lib/supabase/server";

const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Ukuran berkas lebih dari 8 MB." }, { status: 400 });
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) {
    return NextResponse.json({ error: "Gunakan gambar JPG, PNG, WEBP, atau AVIF." }, { status: 400 });
  }

  const input = Buffer.from(await file.arrayBuffer());
  const name = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.webp`;
  const wide = form?.get("wide") === "1";
  let output: Buffer;
  try {
    output = await sharp(input)
      .rotate()
      .resize({ width: wide ? 2560 : 1600, withoutEnlargement: true })
      .webp({ quality: wide ? 84 : 80 })
      .toBuffer();
  } catch {
    return NextResponse.json({ error: "Gambar tidak dapat dibaca." }, { status: 400 });
  }

  if (supabaseConfigured) {
    const supabase = await createSupabaseServer();
    const objectPath = `uploads/${name}`;
    const { error } = await supabase.storage.from("media").upload(objectPath, output, { contentType: "image/webp", upsert: false });
    if (error) return NextResponse.json({ error: `Gagal mengunggah: ${error.message}` }, { status: 500 });
    const { data } = supabase.storage.from("media").getPublicUrl(objectPath);
    return NextResponse.json({ url: data.publicUrl });
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), output);
  return NextResponse.json({ url: `/uploads/${name}` });
}
