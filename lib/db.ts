import fs from "fs";
import path from "path";
import seedData from "@/data/db.json";
import { cleanHtml } from "./sanitize";
import { createSupabaseServer, supabaseConfigured } from "./supabase/server";
import type { Database, Destination, MapGalleryItem, Message, NewsItem } from "./types";

const DIR = path.join(process.cwd(), "data");
const FILE = path.join(DIR, "db.json");

function readJson(): Database {
  return JSON.parse(fs.readFileSync(FILE, "utf8")) as Database;
}

function writeJson(section: "news" | "destinations" | "gallery" | "messages", value: unknown) {
  const db = readJson();
  if (section === "news") db.news.items = value as NewsItem[];
  else if (section === "destinations") db.tourism.destinations = value as Destination[];
  else if (section === "gallery") db.mapGallery = value as MapGalleryItem[];
  else db.messages = value as Message[];
  const tmp = path.join(DIR, `db.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, FILE);
}

type DestRow = {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  summary: string;
  content: string;
  duration: string;
  best_time: string;
  access: string;
  facilities: string[] | null;
  tips: string[] | null;
  images: Destination["images"] | null;
  gmaps_url: string;
  map_image: string;
  map_points: Destination["mapPoints"] | null;
  map_routes: Destination["mapRoutes"] | null;
  map_polygons: Destination["mapPolygons"] | null;
  map_legend: Destination["mapLegend"] | null;
};

type GalleryRow = { id: string; title: string; category: string; description: string; image: string };

type NewsRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  cover: string;
  gallery: string[] | null;
  author: string;
  featured: boolean;
};

type MessageRow = { id: string; name: string; contact: string; body: string; created_at: string };

function mapDestination(row: DestRow): Destination {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    lat: Number(row.lat),
    lng: Number(row.lng),
    summary: row.summary ?? "",
    content: row.content ?? "",
    duration: row.duration ?? "",
    bestTime: row.best_time ?? "",
    access: row.access ?? "",
    facilities: row.facilities ?? [],
    tips: row.tips ?? [],
    images: row.images ?? [],
    gmapsUrl: row.gmaps_url ?? "",
    mapImage: row.map_image ?? "",
    mapPoints: row.map_points ?? [],
    mapRoutes: row.map_routes ?? [],
    mapPolygons: row.map_polygons ?? [],
    mapLegend: row.map_legend ?? [],
  };
}

function mapGallery(row: GalleryRow): MapGalleryItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category ?? "",
    description: row.description ?? "",
    image: row.image ?? "",
  };
}

function mapNews(row: NewsRow): NewsItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    date: String(row.date ?? "").slice(0, 10),
    excerpt: row.excerpt ?? "",
    body: [],
    content: row.content ?? "",
    cover: row.cover ?? "",
    gallery: row.gallery ?? [],
    author: row.author ?? "",
    featured: Boolean(row.featured),
  };
}

function mapMessage(row: MessageRow): Message {
  return { id: row.id, name: row.name, contact: row.contact, body: row.body, createdAt: row.created_at };
}

export async function getDb(): Promise<Database> {
  if (!supabaseConfigured) return readJson();
  const supabase = await createSupabaseServer();
  const [destRes, newsRes, galleryRes, msgRes] = await Promise.all([
    supabase.from("destinations").select("*").order("sort", { ascending: true }),
    supabase.from("news").select("*").order("sort", { ascending: true }),
    supabase.from("map_gallery").select("id, title, category, description, image").order("sort", { ascending: true }),
    supabase.from("messages").select("id, name, contact, body, created_at").order("created_at", { ascending: false }),
  ]);
  if (destRes.error) throw new Error(`Gagal membaca destinasi: ${destRes.error.message}`);
  if (newsRes.error) throw new Error(`Gagal membaca berita: ${newsRes.error.message}`);

  const base = JSON.parse(JSON.stringify(seedData)) as Database;
  base.tourism.destinations = (destRes.data as DestRow[]).map(mapDestination);
  base.news.items = (newsRes.data as NewsRow[]).map(mapNews);
  base.mapGallery = galleryRes.error ? [] : ((galleryRes.data as GalleryRow[]) ?? []).map(mapGallery);
  base.messages = msgRes.error ? [] : ((msgRes.data as MessageRow[]) ?? []).map(mapMessage);
  return base;
}

export async function saveNews(items: NewsItem[]): Promise<void> {
  if (!supabaseConfigured) {
    writeJson("news", items);
    return;
  }
  const supabase = await createSupabaseServer();
  const rows = items.map((item, index) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    category: item.category || "Berita",
    date: item.date || null,
    excerpt: item.excerpt ?? "",
    content: cleanHtml(item.content ?? ""),
    cover: item.cover ?? "",
    gallery: item.gallery ?? [],
    author: item.author ?? "",
    featured: Boolean(item.featured),
    sort: index,
    updated_at: new Date().toISOString(),
  }));
  if (rows.length > 0) {
    const { error } = await supabase.from("news").upsert(rows, { onConflict: "id" });
    if (error) throw new Error(`Gagal menyimpan berita: ${error.message}`);
  }
  const ids = rows.map((row) => row.id);
  const del = supabase.from("news").delete();
  const { error: delError } = ids.length
    ? await del.not("id", "in", `(${ids.map((id) => `"${id}"`).join(",")})`)
    : await del.neq("id", "");
  if (delError) throw new Error(`Gagal menghapus berita: ${delError.message}`);
}

export async function saveDestinations(list: Destination[]): Promise<void> {
  if (!supabaseConfigured) {
    writeJson("destinations", list);
    return;
  }
  const supabase = await createSupabaseServer();
  const rows = list.map((dest, index) => ({
    id: dest.id,
    name: dest.name,
    category: dest.category || "budaya",
    lat: Number(dest.lat) || 0,
    lng: Number(dest.lng) || 0,
    summary: dest.summary ?? "",
    content: cleanHtml(dest.content ?? ""),
    duration: dest.duration ?? "",
    best_time: dest.bestTime ?? "",
    access: dest.access ?? "",
    facilities: dest.facilities ?? [],
    tips: dest.tips ?? [],
    images: dest.images ?? [],
    gmaps_url: dest.gmapsUrl ?? "",
    map_image: dest.mapImage ?? "",
    map_points: dest.mapPoints ?? [],
    map_routes: dest.mapRoutes ?? [],
    map_polygons: dest.mapPolygons ?? [],
    map_legend: dest.mapLegend ?? [],
    sort: index,
    updated_at: new Date().toISOString(),
  }));
  if (rows.length > 0) {
    const { error } = await supabase.from("destinations").upsert(rows, { onConflict: "id" });
    if (error) throw new Error(`Gagal menyimpan destinasi: ${error.message}`);
  }
  const ids = rows.map((row) => row.id);
  const del = supabase.from("destinations").delete();
  const { error: delError } = ids.length
    ? await del.not("id", "in", `(${ids.map((id) => `"${id}"`).join(",")})`)
    : await del.neq("id", "");
  if (delError) throw new Error(`Gagal menghapus destinasi: ${delError.message}`);
}

export async function saveMessages(list: Message[]): Promise<void> {
  if (!supabaseConfigured) {
    writeJson("messages", list);
    return;
  }
  const supabase = await createSupabaseServer();
  const keep = list.filter((m) => /^[0-9a-f-]{36}$/i.test(m.id)).map((m) => m.id);
  const del = supabase.from("messages").delete();
  const { error } = keep.length
    ? await del.not("id", "in", `(${keep.join(",")})`)
    : await del.neq("id", "00000000-0000-0000-0000-000000000000");
  if (error) throw new Error(`Gagal memperbarui pesan: ${error.message}`);
}

export async function addMessage(input: { id: string; name: string; contact: string; body: string; createdAt: string }): Promise<Message> {
  if (!supabaseConfigured) {
    const db = readJson();
    const message: Message = { id: input.id, name: input.name, contact: input.contact, body: input.body, createdAt: input.createdAt };
    writeJson("messages", [message, ...db.messages]);
    return message;
  }
  const supabase = await createSupabaseServer();
  const payload: Record<string, unknown> = { name: input.name, contact: input.contact, body: input.body };
  if (/^[0-9a-f-]{36}$/i.test(input.id)) payload.id = input.id;
  const { data, error } = await supabase
    .from("messages")
    .insert(payload)
    .select("id, name, contact, body, created_at")
    .single();
  if (error) throw new Error(`Gagal menyimpan pesan: ${error.message}`);
  return mapMessage(data as MessageRow);
}

export async function saveGallery(list: MapGalleryItem[]): Promise<void> {
  if (!supabaseConfigured) {
    writeJson("gallery", list);
    return;
  }
  const supabase = await createSupabaseServer();
  const rows = list.map((item, index) => ({
    id: item.id,
    title: item.title,
    category: item.category ?? "",
    description: item.description ?? "",
    image: item.image ?? "",
    sort: index,
    updated_at: new Date().toISOString(),
  }));
  if (rows.length > 0) {
    const { error } = await supabase.from("map_gallery").upsert(rows, { onConflict: "id" });
    if (error) throw new Error(`Gagal menyimpan galeri peta: ${error.message}`);
  }
  const ids = rows.map((row) => row.id);
  const del = supabase.from("map_gallery").delete();
  const { error: delError } = ids.length
    ? await del.not("id", "in", `(${ids.map((id) => `"${id}"`).join(",")})`)
    : await del.neq("id", "");
  if (delError) throw new Error(`Gagal menghapus galeri peta: ${delError.message}`);
}
