export function formatNewsDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export function readMinutes(item: { content?: string; body?: string[]; excerpt?: string }) {
  const raw = (item.content && item.content.trim()) || (item.body ?? []).join(" ") || item.excerpt || "";
  const text = raw.replace(/[#>*`|\-\[\]()!]/g, " ");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return Math.max(1, Math.round(words / 200));
}

const CATEGORY_COLORS: Record<string, string> = {
  berita: "#cf0a16",
  acara: "#b0562a",
  program: "#1f6f50",
  panduan: "#486576",
};

export function categoryColor(name: string) {
  return CATEGORY_COLORS[name.trim().toLowerCase()] ?? "#7a756c";
}
