import fs from 'node:fs';
import path from 'node:path';

const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
const PUB = '/var/www/boutique/public';
const DES = path.join(PUB, 'designs');
const TW = 1290, TH = 1415, CX = 645, CY = 770; // tee photo + chest anchor
const PHOTO = `data:image/jpeg;base64,${fs.readFileSync(path.join(PUB, 'tee-essential.jpg')).toString('base64')}`;
const hrs = (h) => new Date(Date.now() + h * 3600_000).toISOString();
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const wrap = (cx, cy, s, inner) => `<g transform="translate(${cx} ${cy}) scale(${s})">${inner}</g>`;

/* ---------- reusable motifs (authored around origin, ~±160) ---------- */
const M = {
  mountains: (c1 = '#26323f', c2 = '#e7a23f') => `
    <circle cx="55" cy="-46" r="30" fill="${c2}"/>
    <path d="M-150,55 L-58,-48 L-2,28 L62,-66 L150,55 Z" fill="none" stroke="${c1}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M-150,55 L-58,-10 L8,30 L70,-22 L150,55 Z" fill="${c1}" opacity=".12"/>
    <line x1="-160" y1="66" x2="160" y2="66" stroke="${c1}" stroke-width="7" stroke-linecap="round"/>`,
  sun: () => `${Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283; const r1 = 56, r2 = i % 2 ? 92 : 80; return `<line x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * r2}" y2="${Math.sin(a) * r2}" stroke="#e0962f" stroke-width="5" stroke-linecap="round"/>`; }).join('')}<circle r="44" fill="url(#sun)"/>`,
  aurora: () => `
    <path d="M-150,-22 C-70,-78 -10,30 55,-18 S150,-58 150,-12" fill="none" stroke="url(#au)" stroke-width="13" stroke-linecap="round"/>
    <path d="M-150,12 C-78,-42 0,58 60,4 S145,-26 150,18" fill="none" stroke="url(#au)" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <path d="M-150,44 C-72,-2 4,80 66,30 S140,6 150,50" fill="none" stroke="url(#au)" stroke-width="7" stroke-linecap="round" opacity=".45"/>
    ${[-120, -40, 60, 120].map((x, i) => `<circle cx="${x}" cy="${-60 + i * 8}" r="3" fill="#fff" opacity=".9"/>`).join('')}`,
  wave: () => `
    <path d="M-150,34 C-95,-50 -30,-58 8,-16 C42,16 95,26 150,-26 C124,52 50,86 -16,68 C-78,54 -128,68 -150,34 Z" fill="url(#wv)"/>
    <circle cx="-4" cy="-14" r="9" fill="#eef4ff"/><circle cx="40" cy="6" r="6" fill="#eef4ff"/><circle cx="-58" cy="30" r="5" fill="#eef4ff"/>`,
  lunar: () => `${[-128, -64, 0, 64, 128].map((x, i) => {
    const cov = [1, .5, 0, -.5, -1][i];
    return `<circle cx="${x}" cy="-6" r="26" fill="none" stroke="#caa14e" stroke-width="4"/>` +
      (cov ? `<path d="M${x},-32 a26,26 0 0 ${cov > 0 ? 1 : 0} 0,52 a${26 * Math.abs(cov)},26 0 0 ${cov > 0 ? 0 : 1} 0,-52 Z" fill="#caa14e"/>` : '');
  }).join('')}`,
  flower: () => `
    <line x1="0" y1="86" x2="0" y2="-48" stroke="#4e7a3a" stroke-width="5"/>
    ${[0, 51, 102, 153, 204, 255, 306].map((d) => { const a = d * Math.PI / 180; const px = Math.cos(a) * 30, py = -48 + Math.sin(a) * 30; return `<ellipse cx="${px}" cy="${py}" rx="15" ry="27" fill="#e58fb0" transform="rotate(${d} ${px} ${py})"/>`; }).join('')}
    <circle cx="0" cy="-48" r="13" fill="#f4d24a"/>
    <path d="M0,26 q-30,-16 -48,4" fill="none" stroke="#4e7a3a" stroke-width="4"/><path d="M0,52 q30,-16 48,4" fill="none" stroke="#4e7a3a" stroke-width="4"/>`,
  coffee: () => `<g transform="translate(0 -6)"><path d="M-40,-22 h64 v30 a32,32 0 0 1 -64,0 Z" fill="none" stroke="#3a2a1c" stroke-width="7"/><path d="M24,-14 a18,18 0 0 1 0,30" fill="none" stroke="#3a2a1c" stroke-width="7"/><path d="M-22,-40 q7,-11 0,-20 M0,-40 q7,-11 0,-20 M22,-40 q7,-11 0,-20" fill="none" stroke="#b89" stroke-width="4"/></g>`,
  trophy: () => `<g transform="translate(0 -6)"><path d="M-28,-30 h56 v12 a28,28 0 0 1 -56,0 Z" fill="#d9a93f"/><path d="M28,-26 a15,15 0 0 1 0,24 M-28,-26 a15,15 0 0 0 0,24" fill="none" stroke="#d9a93f" stroke-width="6"/><rect x="-9" y="2" width="18" height="16" fill="#d9a93f"/><rect x="-22" y="18" width="44" height="9" fill="#d9a93f"/><text y="-8" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="900" fill="#3a2a1c">Z</text></g>`,
  zzz: () => `${[[-10, -30, 34], [28, -54, 26], [58, -74, 18]].map(([x, y, s]) => `<text x="${x}" y="${y}" font-family="sans-serif" font-weight="900" font-size="${s}" fill="#2b3a4a">z</text>`).join('')}`,
};

/* circular emblem badge: double ring + motif + arched top text + bottom text */
function badge({ motif, top, bottom, color = '#1c2230', scale = 1 }) {
  const tp = 'tparc' + Math.random().toString(36).slice(2, 7);
  return `
    <circle r="172" fill="none" stroke="${color}" stroke-width="3"/>
    <circle r="158" fill="none" stroke="${color}" stroke-width="1.5"/>
    ${wrap(0, -18, 0.92, motif)}
    ${top ? `<defs><path id="${tp}" d="M -132,8 A 132,132 0 0 1 132,8" fill="none"/></defs>
      <text font-family="sans-serif" font-size="26" font-weight="700" letter-spacing="8" fill="${color}"><textPath href="#${tp}" startOffset="50%" text-anchor="middle">${esc(top)}</textPath></text>` : ''}
    ${bottom ? `<text y="118" text-anchor="middle" font-family="serif" font-size="40" letter-spacing="6" fill="${color}">${esc(bottom)}</text>` : ''}`;
}

/* bold typographic lockup for funny tees */
function lockup(lines, { sub, color = '#15151b', rule = true } = {}) {
  const size = lines.length > 2 ? 88 : 104, gap = size * 1.0;
  const total = (lines.length - 1) * gap;
  const t = lines.map((ln, i) => `<text x="0" y="${-total / 2 + i * gap}" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-weight="900" font-size="${size}" letter-spacing="-1" fill="${color}">${esc(ln)}</text>`).join('');
  const r = rule ? `<line x1="-150" y1="${total / 2 + 36}" x2="150" y2="${total / 2 + 36}" stroke="${color}" stroke-width="4"/>` : '';
  const s = sub ? `<text x="0" y="${total / 2 + 78}" text-anchor="middle" font-family="sans-serif" font-size="30" letter-spacing="3" fill="${color}">${esc(sub)}</text>` : '';
  return t + r + s;
}

const DEFS = `
  <linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fd0c9"/><stop offset=".5" stop-color="#6f7bff"/><stop offset="1" stop-color="#d56fc8"/></linearGradient>
  <radialGradient id="sun"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#e08a2c"/></radialGradient>
  <linearGradient id="wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5fb0"/><stop offset="1" stop-color="#0e2a55"/></linearGradient>
  <filter id="ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity="0.16"/></filter>`;

/* ---------- SHIRTS: design printed on the tee photo ---------- */
const shirtDesigns = [
  { key: 'aurora', name: 'Aurora Emblem Tee', designer: 'Lune', price: 220, discount: 30, ends: hrs(20), featured: true,
    desc: 'Aurora waves inside a fine double-ring emblem. A quietly stunning print on a regular-fit tee.',
    print: badge({ motif: M.aurora(), top: 'NORTHERN LIGHTS', bottom: 'AURORA', color: '#3a3f6b', scale: 1 }) },
  { key: 'summit', name: 'Summit Emblem Tee', designer: 'ÉLAN Atelier', price: 215, discount: 35, ends: hrs(12), featured: true,
    desc: 'A layered alpine scene at golden hour, framed as a heritage badge.',
    print: badge({ motif: M.mountains(), top: 'EST · WILDERNESS', bottom: 'WILD & FREE', color: '#26323f' }) },
  { key: 'golden', name: 'Golden Hour Tee', designer: 'ÉLAN Atelier', price: 210, discount: 32, ends: hrs(40), featured: true,
    desc: 'A radiant sun emblem rendered in warm gold inks.',
    print: badge({ motif: M.sun(), top: 'CHASE THE LIGHT', bottom: 'GOLDEN HOUR', color: '#9a6a1f' }) },
  { key: 'tide', name: 'Tide Emblem Tee', designer: 'Corso', price: 215, discount: 26, ends: hrs(34), featured: true,
    desc: 'A single cresting wave in deep indigo, set in a clean circular crest.',
    print: badge({ motif: M.wave(), top: 'OCEAN SOUL', bottom: 'TIDE', color: '#143157' }) },
  { key: 'lunar', name: 'Lunar Phases Tee', designer: 'Maison Verre', price: 218, discount: 28, ends: hrs(30), featured: false,
    desc: 'The phases of the moon traced in gold within a refined ring.',
    print: badge({ motif: M.lunar(), top: 'CELESTIAL', bottom: 'LUNAR', color: '#7a6326' }) },
  { key: 'bloom', name: 'In Bloom Tee', designer: 'Lune', price: 205, discount: 24, ends: hrs(46), featured: false,
    desc: 'A symmetrical wildflower crest — delicate and elegant.',
    print: badge({ motif: M.flower(), top: 'GROW SLOWLY', bottom: 'IN BLOOM', color: '#3f5e30' }) },
  // funny — strong typographic lockups
  { key: 'coffee', name: 'Runs On Coffee Tee', designer: 'Off Duty Co.', price: 150, discount: 50, ends: hrs(6), featured: false,
    desc: 'Scientifically proven* to make you 200% more functional before 9am. (*not proven.)',
    print: wrap(0, -90, 1, M.coffee()) + lockup(['RUNS ON', 'COFFEE'], { sub: '& PURE CHAOS', color: '#3a2a1c' }) },
  { key: 'office', name: 'Out Of Office Tee', designer: 'Off Duty Co.', price: 150, discount: 45, ends: hrs(8), featured: false,
    desc: 'A motivational tee for the unmotivated. Pairs well with a hammock.',
    print: lockup(['OUT OF', 'OFFICE'], { sub: 'PERMANENTLY', color: '#16161b' }) },
  { key: 'nap', name: 'Nap Champion Tee', designer: 'Off Duty Co.', price: 145, discount: 38, ends: hrs(15), featured: false,
    desc: 'Undefeated since birth. Elite-level horizontal performance.',
    print: wrap(0, -96, 1, M.trophy()) + lockup(['NAP', 'CHAMPION'], { sub: 'UNDEFEATED', color: '#2a2a16' }) },
  { key: '404', name: '404 Motivation Tee', designer: 'Off Duty Co.', price: 145, discount: 48, ends: hrs(10), featured: false,
    desc: 'Error 404: the motivation you were looking for could not be found.',
    print: lockup(['404', 'MOTIVATION', 'NOT FOUND'], { color: '#1c1c22' }) },
];

/* ---------- HATS: hand-illustrated cap / beanie with a matching design ---------- */
function studio(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1100"><defs>${DEFS}
    <radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#fbf7f0"/><stop offset="1" stop-color="#ece3d5"/></radialGradient></defs>
    <rect width="900" height="1100" fill="url(#bg)"/>
    <ellipse cx="450" cy="760" rx="270" ry="46" fill="#000" opacity=".10"/>${inner}</svg>`;
}
function cap(body, brim, design) {
  return studio(`
    <path d="M210,560 Q450,710 690,560 Q650,612 450,628 Q250,612 210,560 Z" fill="${brim}"/>
    <path d="M210,560 Q190,300 450,288 Q710,300 690,560 Q450,604 210,560 Z" fill="${body}"/>
    <path d="M450,300 V600" stroke="rgba(0,0,0,.10)" stroke-width="2"/>
    <path d="M350,316 Q360,470 392,592" stroke="rgba(0,0,0,.08)" stroke-width="2" fill="none"/>
    <path d="M550,316 Q540,470 508,592" stroke="rgba(0,0,0,.08)" stroke-width="2" fill="none"/>
    <circle cx="450" cy="298" r="12" fill="${body}" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
    <g filter="url(#ds)">${wrap(450, 452, 0.62, design)}</g>`);
}
function beanie(body, cuff, design) {
  return studio(`
    <path d="M270,540 Q270,290 450,290 Q630,290 630,540 Z" fill="${body}"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${300 + i * 38}" y1="300" x2="${300 + i * 38}" y2="540" stroke="rgba(0,0,0,.06)" stroke-width="3"/>`).join('')}
    <rect x="258" y="520" width="384" height="70" rx="22" fill="${cuff}"/>
    ${Array.from({ length: 14 }, (_, i) => `<line x1="${272 + i * 26}" y1="524" x2="${272 + i * 26}" y2="586" stroke="rgba(0,0,0,.10)" stroke-width="3"/>`).join('')}
    <circle cx="450" cy="276" r="30" fill="${body}"/>
    <g filter="url(#ds)">${wrap(450, 430, 0.5, design)}</g>`);
}

const hatDesigns = [
  { key: 'cap-summit', name: 'Summit Patch Cap', designer: 'ÉLAN Atelier', price: 165, discount: 35, ends: hrs(14), featured: true,
    desc: 'Six-panel cap with an embroidered alpine crest. Adjustable, one size.',
    svg: cap('#2f4a44', '#22382f', badge({ motif: M.mountains('#f3eee2', '#e7a23f'), bottom: 'SUMMIT', color: '#f3eee2' })) },
  { key: 'cap-golden', name: 'Golden Sun Cap', designer: 'ÉLAN Atelier', price: 160, discount: 30, ends: hrs(26), featured: true,
    desc: 'Warm sand cap with a radiant sun emblem stitched on the front panel.',
    svg: cap('#e7d2a6', '#cdb487', badge({ motif: M.sun(), bottom: 'SUNCHASER', color: '#9a6a1f' })) },
  { key: 'cap-tide', name: 'Tide Wave Cap', designer: 'Corso', price: 165, discount: 28, ends: hrs(38), featured: false,
    desc: 'Deep navy cap with a single cresting wave print.',
    svg: cap('#16335c', '#0e244a', badge({ motif: M.wave(), bottom: 'TIDE', color: '#dce8ff' })) },
  { key: 'beanie-aurora', name: 'Aurora Knit Beanie', designer: 'Lune', price: 150, discount: 32, ends: hrs(18), featured: true,
    desc: 'Soft ribbed beanie with an aurora-wave motif. One size, beautifully warm.',
    svg: beanie('#2a2f52', '#1f2240', M.aurora()) },
  { key: 'beanie-bloom', name: 'Wildflower Beanie', designer: 'Lune', price: 145, discount: 24, ends: hrs(44), featured: false,
    desc: 'Cream cashmere-blend beanie with a delicate wildflower crest.',
    svg: beanie('#efe6d4', '#ddd0b8', M.flower()) },
  { key: 'cap-nap', name: 'Nap Champion Cap', designer: 'Off Duty Co.', price: 130, discount: 40, ends: hrs(9), featured: false,
    desc: 'Charcoal cap for elite nappers. Embroidered "zzz" crest. One size.',
    svg: cap('#33373c', '#26292d', `<circle r="150" fill="none" stroke="#d9a93f" stroke-width="3"/>${wrap(0, 6, 1, M.zzz())}<text y="116" text-anchor="middle" font-family="serif" font-size="40" letter-spacing="4" fill="#d9a93f">NAP CLUB</text>`) },
];

function shirtSvg(d) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TW} ${TH}"><defs>${DEFS}</defs>` +
    `<image href="${PHOTO}" x="0" y="0" width="${TW}" height="${TH}"/>` +
    `<g filter="url(#ds)">${wrap(CX, CY, 1, d.print)}</g></svg>`;
}

async function run() {
  fs.mkdirSync(DES, { recursive: true });
  // wipe ALL products (removes the other categories too)
  const all = await (await fetch(API)).json();
  for (const p of all.products) await fetch(API + '?id=' + p.id, { method: 'DELETE', headers: { 'x-seller-token': TOKEN } });
  console.log(`Cleared ${all.products.length} existing products.`);

  let n = 0;
  for (const d of shirtDesigns) {
    fs.writeFileSync(path.join(DES, d.key + '.svg'), shirtSvg(d));
    await post({ category: 'Shirts', name: d.name, designer: d.designer, price: d.price, stock: 40,
      sizes: ['S', 'M', 'L', 'XL'], colors: ['White'], description: d.desc,
      image: `/designs/${d.key}.svg`, featured: d.featured, sale: { active: true, discountPct: d.discount, endsAt: d.ends } });
    n++; console.log('👕', d.name, `−${d.discount}%`);
  }
  for (const d of hatDesigns) {
    fs.writeFileSync(path.join(DES, d.key + '.svg'), d.svg);
    await post({ category: 'Hats', name: d.name, designer: d.designer, price: d.price, stock: 35,
      sizes: ['One Size'], colors: ['As shown'], description: d.desc,
      image: `/designs/${d.key}.svg`, featured: d.featured, sale: { active: true, discountPct: d.discount, endsAt: d.ends } });
    n++; console.log('🧢', d.name, `−${d.discount}%`);
  }
  console.log(`\nDone — ${shirtDesigns.length} shirts + ${hatDesigns.length} hats, all on sale. Categories: Shirts, Hats.`);
}
async function post(p) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN }, body: JSON.stringify(p) });
  const j = await r.json(); if (!j.ok) console.log('  ✗', p.name, j.error);
}
run();
