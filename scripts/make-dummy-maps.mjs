import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = process.cwd();
const db = JSON.parse(fs.readFileSync(path.join(root, "data", "db.json"), "utf8"));
const outDir = path.join(root, "public", "maps");
fs.mkdirSync(outDir, { recursive: true });

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let a = seed;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const CATEGORY_FEATURES = {
  budaya: ["Rumah betang", "Serambi", "Bilik keluarga", "Galeri tenun"],
  alam: ["Jalur setapak", "Mata air", "Tepian sungai", "Rimba adat"],
  kuliner: ["Dapur betang", "Kebun warga", "Meja makan", "Tungku kayu"],
  fasilitas: ["Homestay", "Balai pertemuan", "Parkir", "Toilet"],
};

function buildSvg(dest, index) {
  const rand = rng(hash(dest.id));
  const r = (min, max) => min + rand() * (max - min);
  const W = 1600;
  const H = 1100;

  const greens = ["#3d5738", "#48653f", "#53724a", "#5c7c50", "#364e32", "#65865a"];
  const canopies = [];
  for (let i = 0; i < 220; i += 1) {
    const x = r(0, W);
    const y = r(0, H);
    const rad = r(26, 96);
    canopies.push(
      `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="${greens[Math.floor(rand() * greens.length)]}" opacity="${r(0.35, 0.75).toFixed(2)}"/>`
    );
  }

  const lights = [];
  for (let i = 0; i < 26; i += 1) {
    const x = r(180, W - 160);
    const y = r(160, H - 140);
    lights.push(
      `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r(40, 130).toFixed(0)}" ry="${r(24, 80).toFixed(0)}" fill="#8f9c73" opacity="${r(0.14, 0.34).toFixed(2)}"/>`
    );
  }

  const riverX = r(1240, 1420);
  const river = `M ${riverX.toFixed(0)} -40 C ${(riverX - 120).toFixed(0)} 240, ${(riverX - 240).toFixed(0)} 470, ${(riverX - 150).toFixed(0)} 720 S ${(riverX - 320).toFixed(0)} 1040, ${(riverX - 380).toFixed(0)} 1160`;

  const roadY = r(560, 660);
  const road = `M -40 ${(roadY + 40).toFixed(0)} C 300 ${(roadY - 120).toFixed(0)}, 520 ${(roadY + 60).toFixed(0)}, 760 ${(roadY - 10).toFixed(0)} S 1160 ${(roadY + 30).toFixed(0)}, 1320 ${(roadY + 170).toFixed(0)}`;

  const cx = 860;
  const cy = 600;

  const houses = [];
  const roofColors = ["#7a5140", "#8a6248", "#6c5545", "#947059", "#5f4a3f"];
  houses.push(
    `<g opacity="0.35"><rect x="${cx - 170}" y="${cy - 34}" width="330" height="62" rx="8" fill="#121212"/></g>`
  );
  houses.push(
    `<rect x="${cx - 180}" y="${cy - 46}" width="330" height="62" rx="7" fill="#7a5140" stroke="#4d3227" stroke-width="3"/>` +
      `<line x1="${cx - 160}" y1="${cy - 30}" x2="${cx + 130}" y2="${cy - 30}" stroke="#a9755d" stroke-width="5" opacity="0.8"/>` +
      `<line x1="${cx - 160}" y1="${cy - 4}" x2="${cx + 130}" y2="${cy - 4}" stroke="#4d3227" stroke-width="3" opacity="0.5"/>`
  );
  for (let i = 0; i < 12; i += 1) {
    const ang = r(0, Math.PI * 2);
    const dist = r(130, 300);
    const x = cx + Math.cos(ang) * dist * 1.25;
    const y = cy + Math.sin(ang) * dist * 0.72;
    const w = r(44, 88);
    const h = r(28, 44);
    const rot = r(-28, 28).toFixed(1);
    houses.push(
      `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rot})">` +
        `<rect x="${(-w / 2 - 4).toFixed(0)}" y="${(-h / 2 + 4).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="4" fill="#121212" opacity="0.3"/>` +
        `<rect x="${(-w / 2).toFixed(0)}" y="${(-h / 2).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="3" fill="${roofColors[Math.floor(rand() * roofColors.length)]}" stroke="#3f2d24" stroke-width="2"/>` +
        `</g>`
    );
  }

  const plots = [];
  for (let i = 0; i < 7; i += 1) {
    const x = r(240, 620);
    const y = r(200, 900);
    const w = r(60, 120);
    const h = r(35, 70);
    plots.push(
      `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${r(-18, 18).toFixed(0)})" opacity="0.7">` +
        `<rect width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="4" fill="#8d9470" stroke="#6d7555" stroke-width="2"/>` +
        `${Array.from({ length: 4 }, (_, k) => `<line x1="6" y1="${10 + k * (h / 5)}" x2="${w - 6}" y2="${10 + k * (h / 5)}" stroke="#6d7555" stroke-width="2" opacity="0.6"/>`).join("")}` +
        `</g>`
    );
  }

  const labels =
    dest.subPoints.length > 0
      ? dest.subPoints.map((point) => point.name)
      : [CATEGORY_FEATURES[dest.category]?.[index % 4] ?? "Titik utama", dest.name, "Jalur tamu"];
  const slots = [
    { x: cx - 360, y: cy - 210 },
    { x: cx + 170, y: cy - 180 },
    { x: cx + 90, y: cy + 190 },
    { x: cx - 390, y: cy + 150 },
  ];
  const pins = labels.slice(0, 3).map((label, i) => {
    const slot = slots[(i + index) % slots.length];
    const text = esc(label);
    const w = Math.max(120, label.length * 11 + 46);
    return (
      `<g>` +
      `<line x1="${slot.x + 16}" y1="${slot.y + 16}" x2="${cx + (i === 0 ? -60 : i === 1 ? 70 : -10)}" y2="${cy + (i === 0 ? -20 : i === 1 ? -30 : 26)}" stroke="#f3f2ef" stroke-width="3" stroke-dasharray="7 7" opacity="0.85"/>` +
      `<circle cx="${slot.x + 16}" cy="${slot.y + 16}" r="11" fill="#cf0a16" stroke="#ffffff" stroke-width="4"/>` +
      `<rect x="${slot.x - w + 16}" y="${slot.y - 16}" width="${w}" height="40" rx="20" fill="#f3f2ef" opacity="0.95"/>` +
      `<text x="${slot.x + 4}" y="${slot.y + 11}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="600" fill="#121212">${text}</text>` +
      `</g>`
    );
  });

  const categoryLabel = db.tourism.categories.find((cat) => cat.id === dest.category)?.label ?? dest.category;
  const name = esc(dest.name);
  const headerW = Math.max(430, Math.min(760, name.length * 19 + 90));
  const coord = `${Number(dest.lat).toFixed(4)}° LU · ${Number(dest.lng).toFixed(4)}° BT`;

  const grid = [];
  for (let x = 100; x < W; x += 100) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#ffffff" stroke-width="1" opacity="0.05"/>`);
  for (let y = 100; y < H; y += 100) grid.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#ffffff" stroke-width="1" opacity="0.05"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="terrain" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5a7350"/>
      <stop offset="0.5" stop-color="#465e40"/>
      <stop offset="1" stop-color="#3a5136"/>
    </linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#000000" flood-opacity="0.35"/>
    </filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#terrain)"/>
  ${lights.join("\n  ")}
  ${canopies.join("\n  ")}
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.05"/>
  <ellipse cx="${cx}" cy="${cy}" rx="360" ry="235" fill="#b3a887" opacity="0.62"/>
  <ellipse cx="${cx + 30}" cy="${cy + 10}" rx="250" ry="150" fill="#c7bca0" opacity="0.55"/>
  <path d="${river}" fill="none" stroke="#c9bda0" stroke-width="132" stroke-linecap="round" opacity="0.45"/>
  <path d="${river}" fill="none" stroke="#5c7882" stroke-width="96" stroke-linecap="round"/>
  <path d="${river}" fill="none" stroke="#7fa0aa" stroke-width="52" stroke-linecap="round" opacity="0.8"/>
  <path d="${river}" fill="none" stroke="#c9dde2" stroke-width="10" stroke-dasharray="34 46" opacity="0.4"/>
  <text x="${riverX - 195}" y="470" font-family="Consolas, monospace" font-size="21" letter-spacing="4" fill="#eef5f6" opacity="0.85" transform="rotate(78 ${riverX - 195} 470)">SUNGAI UTIK</text>
  ${plots.join("\n  ")}
  <path d="${road}" fill="none" stroke="#7a6a4e" stroke-width="34" stroke-linecap="round" opacity="0.55"/>
  <path d="${road}" fill="none" stroke="#cbb994" stroke-width="24" stroke-linecap="round"/>
  <path d="${road}" fill="none" stroke="#efe6d2" stroke-width="3" stroke-dasharray="18 16" opacity="0.9"/>
  ${houses.join("\n  ")}
  ${grid.join("\n  ")}
  <g transform="translate(1518 122)">
    <circle r="34" fill="#f3f2ef" opacity="0.94"/>
    <path d="M0 -22 L12 14 L0 7 L-12 14 Z" fill="#121212"/>
    <text y="-36" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#f3f2ef">U</text>
  </g>
  <g filter="url(#soft)">
    <rect x="40" y="40" width="${headerW.toFixed(0)}" height="126" rx="18" fill="#f3f2ef" opacity="0.95"/>
    <text x="66" y="76" font-family="Consolas, monospace" font-size="14" letter-spacing="3" fill="#a10610">PETA CITRA DRONE · DUMMY</text>
    <text x="66" y="118" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="700" letter-spacing="-0.5" fill="#121212">${name}</text>
    <text x="66" y="146" font-family="Consolas, monospace" font-size="14.5" fill="#5a5a56">${categoryLabel.toUpperCase()} · ${coord}</text>
  </g>
  <g>
    <rect x="${W - 178}" y="40" width="138" height="42" rx="21" fill="#cf0a16"/>
    <text x="${W - 109}" y="68" text-anchor="middle" font-family="Consolas, monospace" font-size="16" font-weight="700" letter-spacing="2" fill="#ffffff">DUMMY</text>
  </g>
  ${pins.join("\n  ")}
  <g filter="url(#soft)">
    <rect x="40" y="${H - 88}" width="760" height="48" rx="14" fill="#f3f2ef" opacity="0.94"/>
    <text x="64" y="${H - 57}" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" fill="#121212">Peta: Tim Geo-Digital Initiative ARUTALA 2027</text>
    <text x="402" y="${H - 57}" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#5a5a56">· Gambar sementara, ganti melalui admin destinasi</text>
  </g>
  <g transform="translate(${W - 300} ${H - 78})">
    <rect x="0" y="0" width="250" height="40" rx="10" fill="#121212" opacity="0.55"/>
    <line x1="24" y1="22" x2="150" y2="22" stroke="#f3f2ef" stroke-width="4"/>
    <line x1="24" y1="13" x2="24" y2="31" stroke="#f3f2ef" stroke-width="4"/>
    <line x1="150" y1="13" x2="150" y2="31" stroke="#f3f2ef" stroke-width="4"/>
    <text x="168" y="28" font-family="Consolas, monospace" font-size="15" fill="#f3f2ef">0 — 50 m</text>
  </g>
</svg>`;
}

const results = [];
for (let i = 0; i < db.tourism.destinations.length; i += 1) {
  const dest = db.tourism.destinations[i];
  const svg = buildSvg(dest, i);
  const file = path.join(outDir, `${dest.id}.webp`);
  await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(file);
  results.push({ id: dest.id, file, size: fs.statSync(file).size });
}

console.log(JSON.stringify(results, null, 2));
