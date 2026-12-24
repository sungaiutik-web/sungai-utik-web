import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = process.cwd();
const db = JSON.parse(fs.readFileSync(path.join(root, "data", "db.json"), "utf8"));
const outDir = path.join(root, "public", "maps");
fs.mkdirSync(outDir, { recursive: true });

// Kanvas kerja A4 landscape (rasio 297:210); dirender 1.5x untuk tajam saat zoom.
const W = 1584;
const H = 1120;
const OUT_W = 2376;
const OUT_H = 1680;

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

function baseMap(seed) {
  const rand = rng(seed);
  const r = (min, max) => min + rand() * (max - min);
  const greens = ["#3d5738", "#48653f", "#53724a", "#5c7c50", "#364e32", "#65865a"];
  const canopies = [];
  for (let i = 0; i < 230; i += 1) {
    const x = r(0, W);
    const y = r(0, H);
    const rad = r(26, 96);
    canopies.push(
      `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="${greens[Math.floor(rand() * greens.length)]}" opacity="${r(0.35, 0.75).toFixed(2)}"/>`
    );
  }
  const lights = [];
  for (let i = 0; i < 28; i += 1) {
    const x = r(120, W - 120);
    const y = r(120, H - 120);
    lights.push(
      `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r(40, 130).toFixed(0)}" ry="${r(24, 80).toFixed(0)}" fill="#8f9c73" opacity="${r(0.14, 0.34).toFixed(2)}"/>`
    );
  }
  const riverX = r(1250, 1390);
  const river = `M ${riverX.toFixed(0)} -40 C ${(riverX - 120).toFixed(0)} 240, ${(riverX - 240).toFixed(0)} 470, ${(riverX - 150).toFixed(0)} 720 S ${(riverX - 320).toFixed(0)} 1040, ${(riverX - 380).toFixed(0)} 1160`;
  const roadY = r(560, 650);
  const road = `M -40 ${(roadY + 40).toFixed(0)} C 300 ${(roadY - 110).toFixed(0)}, 520 ${(roadY + 60).toFixed(0)}, 760 ${(roadY - 10).toFixed(0)} S 1160 ${(roadY + 30).toFixed(0)}, 1320 ${(roadY + 150).toFixed(0)}`;
  const cx = 860;
  const cy = 595;

  const houses = [];
  const roofColors = ["#7a5140", "#8a6248", "#6c5545", "#947059", "#5f4a3f"];
  houses.push(`<g opacity="0.35"><rect x="${cx - 170}" y="${cy - 34}" width="330" height="62" rx="8" fill="#121212"/></g>`);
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
    const x = r(220, 600);
    const y = r(180, 880);
    const w = r(60, 120);
    const h = r(35, 70);
    plots.push(
      `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${r(-18, 18).toFixed(0)})" opacity="0.7">` +
        `<rect width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="4" fill="#8d9470" stroke="#6d7555" stroke-width="2"/>` +
        `${Array.from({ length: 4 }, (_, k) => `<line x1="6" y1="${10 + k * (h / 5)}" x2="${w - 6}" y2="${10 + k * (h / 5)}" stroke="#6d7555" stroke-width="2" opacity="0.6"/>`).join("")}` +
        `</g>`
    );
  }

  return `
  <defs>
    <linearGradient id="terrain" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5a7350"/>
      <stop offset="0.5" stop-color="#465e40"/>
      <stop offset="1" stop-color="#3a5136"/>
    </linearGradient>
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
  ${plots.join("\n  ")}
  <path d="${road}" fill="none" stroke="#7a6a4e" stroke-width="34" stroke-linecap="round" opacity="0.55"/>
  <path d="${road}" fill="none" stroke="#cbb994" stroke-width="24" stroke-linecap="round"/>
  <path d="${road}" fill="none" stroke="#efe6d2" stroke-width="3" stroke-dasharray="18 16" opacity="0.9"/>
  ${houses.join("\n  ")}`;
}

function svgDoc(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OUT_W}" height="${OUT_H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
}

function sheet(seed, title, subtitle) {
  const body = baseMap(seed);
  const cx = 860;
  const cy = 595;
  return svgDoc(`
  ${body}
  <polygon points="520,430 800,350 1120,420 1080,760 760,820 470,700" fill="#cf0a16" opacity="0.16" stroke="#ffffff" stroke-width="4"/>
  <polyline points="180,650 420,610 620,620 860,595" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.85"/>
  <polyline points="180,650 420,610 620,620 860,595" fill="none" stroke="#121212" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 10"/>
  <circle cx="${cx - 130}" cy="${cy - 95}" r="14" fill="#cf0a16" stroke="#ffffff" stroke-width="5"/>
  <circle cx="${cx + 170}" cy="${cy - 40}" r="14" fill="#cf0a16" stroke="#ffffff" stroke-width="5"/>
  <circle cx="${cx}" cy="${cy}" r="14" fill="#121212" stroke="#ffffff" stroke-width="5"/>
  <g>
    <rect x="48" y="48" width="540" height="122" rx="16" fill="#f3f2ef" opacity="0.95"/>
    <text x="74" y="84" font-family="Consolas, monospace" font-size="14" letter-spacing="3" fill="#a10610">CONTOH OUTPUT PETA</text>
    <text x="74" y="126" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#121212">${esc(title)}</text>
    <text x="74" y="152" font-family="Consolas, monospace" font-size="14" fill="#5a5a56">${esc(subtitle)}</text>
  </g>
  <g transform="translate(${W - 122} 136)">
    <circle r="34" fill="#f3f2ef" opacity="0.94"/>
    <path d="M0 -22 L12 14 L0 7 L-12 14 Z" fill="#121212"/>
  </g>
  <g>
    <rect x="48" y="${H - 76}" width="560" height="34" rx="10" fill="#f3f2ef" opacity="0.92"/>
    <text x="68" y="${H - 53}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="#121212">Tim Geo-Digital Initiative ARUTALA 2027 · Peta contoh</text>
  </g>
  <g transform="translate(${W - 280} ${H - 76})">
    <rect x="0" y="0" width="220" height="34" rx="9" fill="#121212" opacity="0.55"/>
    <line x1="20" y1="19" x2="130" y2="19" stroke="#f3f2ef" stroke-width="4"/>
    <line x1="20" y1="11" x2="20" y2="27" stroke="#f3f2ef" stroke-width="4"/>
    <line x1="130" y1="11" x2="130" y2="27" stroke="#f3f2ef" stroke-width="4"/>
    <text x="146" y="24" font-family="Consolas, monospace" font-size="13" fill="#f3f2ef">0 — 50 m</text>
  </g>`);
}

for (const dest of db.tourism.destinations) {
  const svg = svgDoc(baseMap(hash(dest.id)));
  const file = path.join(outDir, `${dest.id}.webp`);
  await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(file);
}

const sheets = [
  { file: "galeri-1.webp", seed: "galeri-peta-wisata", title: "Peta Wisata Dusun", subtitle: "PETA TEMATIK · SKALA 1:2.000" },
  { file: "galeri-2.webp", seed: "galeri-kawasan-hutan", title: "Peta Kawasan Hutan Adat", subtitle: "PETA KAWASAN · SKALA 1:5.000" },
  { file: "galeri-3.webp", seed: "galeri-akses-sungai", title: "Peta Akses dan Sungai", subtitle: "PETA TEMATIK · SKALA 1:3.000" },
];
for (const item of sheets) {
  const svg = sheet(hash(item.seed), item.title, item.subtitle);
  await sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(path.join(outDir, item.file));
}

console.log("dummy basemaps + gallery generated", { W: OUT_W, H: OUT_H });
