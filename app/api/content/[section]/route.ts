import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { getDb, saveCustomMaps, saveDestinations, saveMessages, saveNews } from "@/lib/db";
import type { CustomMap, Destination, Message, NewsItem } from "@/lib/types";

const ALLOWED = ["news", "destinations", "maps", "messages"] as const;
type Allowed = (typeof ALLOWED)[number];

function isAllowed(value: string): value is Allowed {
  return (ALLOWED as readonly string[]).includes(value);
}

export async function GET(_request: Request, { params }: { params: Promise<{ section: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  const { section } = await params;
  if (!isAllowed(section)) return NextResponse.json({ error: "Bagian tidak dikenal." }, { status: 404 });
  const db = await getDb();
  if (section === "news") return NextResponse.json(db.news);
  if (section === "destinations") return NextResponse.json({ destinations: db.tourism.destinations });
  if (section === "maps") return NextResponse.json({ maps: db.customMaps });
  return NextResponse.json(db.messages);
}

export async function PUT(request: Request, { params }: { params: Promise<{ section: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  const { section } = await params;
  if (!isAllowed(section)) return NextResponse.json({ error: "Bagian tidak dikenal." }, { status: 404 });
  const body = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  try {
    if (section === "news") {
      if (!Array.isArray(body.items)) return NextResponse.json({ error: "Data berita tidak valid." }, { status: 400 });
      await saveNews(body.items as NewsItem[]);
    } else if (section === "destinations") {
      if (!Array.isArray(body.destinations)) return NextResponse.json({ error: "Data destinasi tidak valid." }, { status: 400 });
      await saveDestinations(body.destinations as Destination[]);
    } else if (section === "maps") {
      if (!Array.isArray(body.maps)) return NextResponse.json({ error: "Data peta tidak valid." }, { status: 400 });
      await saveCustomMaps(body.maps as CustomMap[]);
    } else {
      if (!Array.isArray(body)) return NextResponse.json({ error: "Data pesan tidak valid." }, { status: 400 });
      await saveMessages(body as Message[]);
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal menyimpan." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
