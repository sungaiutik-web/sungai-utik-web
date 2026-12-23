import fs from "fs";
import path from "path";
import { createSupabaseServer, supabaseConfigured } from "./supabase/server";
import type { Database, Message, SectionKey } from "./types";

const DIR = path.join(process.cwd(), "data");
const FILE = path.join(DIR, "db.json");

function readJson(): Database {
  return JSON.parse(fs.readFileSync(FILE, "utf8")) as Database;
}

function writeJsonSection<K extends SectionKey>(section: K, value: Database[K]) {
  const db = readJson();
  db[section] = value;
  const tmp = path.join(DIR, `db.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, FILE);
}

const DECLARED_KEYS: SectionKey[] = ["hero", "about", "organization", "tourism", "information", "news", "contact"];

function mapMessage(row: { id: string; name: string; contact: string; body: string; created_at: string }): Message {
  return { id: row.id, name: row.name, contact: row.contact, body: row.body, createdAt: row.created_at };
}

export async function getDb(): Promise<Database> {
  if (supabaseConfigured) {
    const supabase = await createSupabaseServer();
    const { data: rows, error } = await supabase.from("site_content").select("key, value");
    if (error) throw new Error(`Gagal membaca konten: ${error.message}`);
    const db = readJson() as Database;
    for (const row of rows ?? []) {
      const key = row.key as SectionKey;
      if ((DECLARED_KEYS as string[]).includes(key)) {
        (db as unknown as Record<string, unknown>)[key] = row.value;
      }
    }
    const { data: msgs, error: msgError } = await supabase
      .from("messages")
      .select("id, name, contact, body, created_at")
      .order("created_at", { ascending: false });
    db.messages = msgError ? [] : (msgs ?? []).map(mapMessage);
    return db;
  }
  return readJson();
}

export async function writeSection<K extends SectionKey>(section: K, value: Database[K]): Promise<void> {
  if (!supabaseConfigured) {
    writeJsonSection(section, value);
    return;
  }
  const supabase = await createSupabaseServer();
  if (section === "messages") {
    const list = value as Message[];
    const keepIds = list.filter((m) => /^[0-9a-f-]{36}$/i.test(m.id)).map((m) => m.id);
    const del = supabase.from("messages").delete();
    const { error: delError } = keepIds.length
      ? await del.not("id", "in", `(${keepIds.join(",")})`)
      : await del.neq("id", "00000000-0000-0000-0000-000000000000");
    if (delError) throw new Error(`Gagal memperbarui pesan: ${delError.message}`);
    return;
  }
  const { error } = await supabase
    .from("site_content")
    .upsert({ key: section, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(`Gagal menyimpan ${section}: ${error.message}`);
}

export async function addMessage(input: { id: string; name: string; contact: string; body: string; createdAt: string }): Promise<Message> {
  if (!supabaseConfigured) {
    const db = readJson();
    const message: Message = { id: input.id, name: input.name, contact: input.contact, body: input.body, createdAt: input.createdAt };
    db.messages = [message, ...db.messages];
    writeJsonSection("messages", db.messages);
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
  return mapMessage(data);
}

export const CONTENT_SECTIONS = ["hero", "about", "organization", "tourism", "information", "news", "contact"] as const;
export const ALL_SECTIONS = [...CONTENT_SECTIONS, "messages"] as const;
