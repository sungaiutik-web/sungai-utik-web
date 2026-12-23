import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { ALL_SECTIONS, getDb, writeSection } from "@/lib/db";
import type { Database, SectionKey } from "@/lib/types";

function isSection(value: string): value is SectionKey {
  return (ALL_SECTIONS as readonly string[]).includes(value);
}

export async function GET(_request: Request, { params }: { params: Promise<{ section: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  const { section } = await params;
  if (!isSection(section)) return NextResponse.json({ error: "Bagian tidak dikenal." }, { status: 404 });
  return NextResponse.json((await getDb())[section]);
}

export async function PUT(request: Request, { params }: { params: Promise<{ section: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  const { section } = await params;
  if (!isSection(section)) return NextResponse.json({ error: "Bagian tidak dikenal." }, { status: 404 });
  const body = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  try {
    await writeSection(section, body as Database[typeof section]);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal menyimpan." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
