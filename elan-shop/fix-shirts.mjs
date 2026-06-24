import fs from 'node:fs';
import path from 'node:path';

const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
const PUB = '/var/www/boutique/public';
const DES = path.join(PUB, 'designs');
const TW = 1290, TH = 1415, CX = 645, CY = 730; // chest centre on the tee photo
const PHOTO = `data:image/jpeg;base64,${fs.readFileSync(path.join(PUB, 'tee-essential.jpg')).toString('base64')}`;
const hrs = (h) => new Date(Date.now() + h * 3600_000).toISOString();
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const FONT = 'Arial, Helvetica, sans-serif';

const DEFS = `
 <linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2bb6ae"/><stop offset=".5" stop-color="#5566e6"/><stop offset="1" stop-color="#b94fae"/></linearGradient>
 <radialGradient id="sun"><stop offset="0" stop-color="#f0b24f"/><stop offset="1" stop-color="#c9711f"/></radialGradient>
 <linearGradient id="wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a5aa6"/><stop offset="1" stop-color="#0d2747"/></linearGradient>`;

/* motifs authored centred on origin, ~±150 */
const motif = {
  aurora: () => `
    <path d="M-150,-18 C-72,-74 -10,30 55,-16 S150,-54 150,-10" fill="none" stroke="url(#au)" stroke-width="12" stroke-linecap="round"/>
    <path d="M-150,14 C-78,-40 0,56 60,4 S145,-24 150,18" fill="none" stroke="url(#au)" stroke-width="9" stroke-linecap="round" opacity=".8"/>
    <path d="M-150,42 C-72,0 4,76 66,28 S140,6 150,46" fill="none" stroke="url(#au)" stroke-width="6" stroke-linecap="round" opacity=".55"/>`,
  sun: () => `${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283; const r1 = 52, r2 = i % 2 ? 90 : 74; return `<line x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * r2}" y2="${Math.sin(a) * r2}" stroke="#c9751f" stroke-width="5" stroke-linecap="round"/>`; }).join('')}<circle r="42" fill="url(#sun)"/>`,
  mountains: () => `
    <circle cx="52" cy="-44" r="26" fill="#d98b2c"/>
    <path d="M-140,52 L-54,-46 L-2,26 L58,-62 L140,52 Z" fill="none" stroke="#27323d" stroke-width="8" stroke-linejoin="round"/>
    <line x1="-150" y1="62" x2="150" y2="62" stroke="#27323d" stroke-width="6" stroke-linecap="round"/>`,
  wave: () => `
    <path d="M-145,30 C-92,-48 -28,-56 8,-15 C40,15 92,25 145,-25 C120,50 48,82 -16,64 C-76,50 -124,64 -145,30 Z" fill="url(#wv)"/>
    <circle cx="-2" cy="-12" r="8" fill="#eef4ff"/><circle cx="38" cy="6" r="5" fill="#eef4ff"/>`,
};

/* clean circular emblem: ring + motif + hairline rule + straight spaced name */
function emblem(color, m, name, top) {
  return `
    <circle r="198" fill="none" stroke="${color}" stroke-width="3"/>
    <circle r="184" fill="none" stroke="${color}" stroke-width="1.2"/>
    ${top ? `<text x="0" y="-150" text-anchor="middle" font-family="${FONT}" font-size="24" font-weight="700" letter-spacing="9" fill="${color}">${esc(top)}</text>` : ''}
    <g transform="translate(0 -26)">${m}</g>
    <line x1="-90" y1="74" x2="90" y2="74" stroke="${color}" stroke-width="2"/>
    <text x="0" y="128" text-anchor="middle" font-family="${FONT}" font-size="52" font-weight="800" letter-spacing="6" fill="${color}">${esc(name)}</text>`;
}

/* bold typographic lockup with framing hairlines */
function lockup(lines, sub, color = '#16161a') {
  const size = lines.length >= 3 ? 92 : 116;
  const gap = size * 0.96;
  const total = (lines.length - 1) * gap;
  const top = -total / 2 - size * 0.62;
  const bot = total / 2 + size * 0.62;
  const words = lines.map((ln, i) => `<text x="0" y="${-total / 2 + i * gap}" text-anchor="middle" dominant-baseline="middle" font-family="${FONT}" font-weight="900" font-size="${size}" letter-spacing="-2" fill="${color}">${esc(ln)}</text>`).join('');
  return `
    <line x1="-200" y1="${top}" x2="200" y2="${top}" stroke="${color}" stroke-width="4"/>
    ${words}
    <line x1="-200" y1="${bot}" x2="200" y2="${bot}" stroke="${color}" stroke-width="4"/>
    ${sub ? `<text x="0" y="${bot + 46}" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="700" letter-spacing="6" fill="${color}">${esc(sub)}</text>` : ''}`;
}

const shirts = [
  { key: 's2-aurora', name: 'Aurora', designer: 'Lune', price: 220, discount: 30, ends: hrs(20), featured: true,
    desc: 'Northern-lights emblem, screen-printed and blended into the fabric. Regular fit.',
    print: emblem('#3a3f6b', motif.aurora(), 'AURORA', 'NORTHERN LIGHTS') },
  { key: 's2-summit', name: 'Summit', designer: 'ÉLAN Atelier', price: 215, discount: 35, ends: hrs(12), featured: true,
    desc: 'A clean alpine crest at golden hour. Understated and elegant.',
    print: emblem('#27323d', motif.mountains(), 'SUMMIT', 'WILD & FREE') },
  { key: 's2-golden', name: 'Golden Hour', designer: 'ÉLAN Atelier', price: 210, discount: 32, ends: hrs(40), featured: true,
    desc: 'A radiant sun emblem in warm gold ink.',
    print: emblem('#9a6a1f', motif.sun(), 'GOLDEN HOUR', 'CHASE THE LIGHT') },
  { key: 's2-tide', name: 'Tide', designer: 'Corso', price: 215, discount: 26, ends: hrs(34), featured: true,
    desc: 'A single cresting wave set in a calm circular crest.',
    print: emblem('#143157', motif.wave(), 'TIDE', 'OCEAN SOUL') },
  { key: 's2-coffee', name: 'Runs on Coffee', designer: 'Off Duty Co.', price: 150, discount: 50, ends: hrs(6), featured: false,
    desc: 'A bold statement print. Functions only after caffeine.',
    print: lockup(['RUNS ON', 'COFFEE'], '& PURE CHAOS', '#2f2118') },
  { key: 's2-office', name: 'Out of Office', designer: 'Off Duty Co.', price: 150, discount: 45, ends: hrs(8), featured: false,
    desc: 'A motivational tee for the unmotivated.',
    print: lockup(['OUT OF', 'OFFICE'], 'PERMANENTLY') },
  { key: 's2-nap', name: 'Nap Champion', designer: 'Off Duty Co.', price: 145, discount: 38, ends: hrs(15), featured: false,
    desc: 'Undefeated since birth.',
    print: lockup(['NAP', 'CHAMPION'], 'UNDEFEATED', '#22210f') },
  { key: 's2-404', name: '404 Motivation', designer: 'Off Duty Co.', price: 145, discount: 48, ends: hrs(10), featured: false,
    desc: 'Error 404 — motivation not found.',
    print: lockup(['404', 'MOTIVATION', 'NOT FOUND']) },
];

function svg(d) {
  // mix-blend-mode:multiply makes the print sink into the fabric (looks truly printed & on-line)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TW} ${TH}"><defs>${DEFS}</defs>` +
    `<image href="${PHOTO}" x="0" y="0" width="${TW}" height="${TH}"/>` +
    `<g style="mix-blend-mode:multiply" opacity="0.92" transform="translate(${CX} ${CY})">${d.print}</g></svg>`;
}

async function run() {
  fs.mkdirSync(DES, { recursive: true });
  const cur = await (await fetch(API + '?category=Shirts')).json();
  for (const p of cur.products) await fetch(API + '?id=' + p.id, { method: 'DELETE', headers: { 'x-seller-token': TOKEN } });
  console.log(`Removed ${cur.products.length} old shirts.`);
  let n = 0;
  for (const d of shirts) {
    fs.writeFileSync(path.join(DES, d.key + '.svg'), svg(d));
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN },
      body: JSON.stringify({ category: 'Shirts', name: d.name, designer: d.designer, price: d.price, stock: 40, sizes: ['S', 'M', 'L', 'XL'], colors: ['White'], description: d.desc, image: `/designs/${d.key}.svg`, featured: d.featured, sale: { active: true, discountPct: d.discount, endsAt: d.ends } }) });
    const j = await r.json(); if (j.ok) { n++; console.log('👕', d.name, `−${d.discount}%`); } else console.log('✗', d.name, j.error);
  }
  console.log(`\nRebuilt ${n} shirts with multiply-blended, centred prints.`);
}
run();
