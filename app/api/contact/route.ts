import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { addMessage } from "@/lib/db";

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const name = clean(data?.name, 120);
  const contact = clean(data?.contact, 160);
  const body = clean(data?.body, 2000);
  if (!name || !contact || !body) {
    return NextResponse.json({ error: "Lengkapi nama, kontak, dan pesan." }, { status: 400 });
  }
  try {
    await addMessage({
      id: `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`,
      name,
      contact,
      body,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal menyimpan pesan." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
