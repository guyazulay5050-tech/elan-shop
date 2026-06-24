import fs from 'node:fs';
import path from 'node:path';

const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
const DESIGNS = '/var/www/boutique/public/designs';
const W = 1290, H = 1415, CX = 645, CY = 775; // chest anchor on the tee photo

// embed the photo as a data URI so the SVG renders inside <img> (secure static mode blocks external refs)
const b64 = fs.readFileSync('/var/www/boutique/public/tee-essential.jpg').toString('base64');
const PHOTO = `data:image/jpeg;base64,${b64}`;
const hrs = (h) => new Date(Date.now() + h * 3600_000).toISOString();
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// centered multi-line text printed on the chest
function text(lines, { size = 64, weight = 800, fill = '#16161a', gap = 1.06, font = 'sans-serif', ls = 1 } = {}) {
  const total = (lines.length - 1) * size * gap;
  return lines.map((ln, i) =>
    `<text x="${CX}" y="${CY - total / 2 + i * size * gap}" text-anchor="middle" dominant-baseline="middle" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${fill}">${esc(ln)}</text>`
  ).join('');
}
const G = (inner) => `<g transform="translate(${CX} ${CY})">${inner}</g>`;

// ---- the designs (my choice): funny + beautiful, all on regular tees ----
const designs = [
  // ✨ beautiful
  { key: 'aurora', name: 'Aurora Print Tee', designer: 'Lune', price: 220, discount: 30, ends: hrs(20), featured: true,
    desc: 'Hand-illustrated aurora waves screen-printed across the chest on a soft regular-fit tee.',
    defs: `<linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fd0c9"/><stop offset=".5" stop-color="#6f7bff"/><stop offset="1" stop-color="#d56fc8"/></linearGradient>`,
    overlay: G(`
      <path d="M-185,-30 C-90,-95 -20,35 60,-25 S180,-70 185,-15" fill="none" stroke="url(#au)" stroke-width="15" stroke-linecap="round"/>
      <path d="M-185,10 C-100,-50 -10,70 70,5 S175,-30 185,20" fill="none" stroke="url(#au)" stroke-width="12" stroke-linecap="round" opacity=".75"/>
      <path d="M-185,48 C-95,-5 0,95 80,35 S170,5 185,55" fill="none" stroke="url(#au)" stroke-width="9" stroke-linecap="round" opacity=".5"/>
      <text x="0" y="120" text-anchor="middle" font-family="serif" font-size="52" letter-spacing="10" fill="#3a3f6b">AURORA</text>`) },
  { key: 'mountains', name: 'Wild & Free Tee', designer: 'ÉLAN Atelier', price: 210, discount: 35, ends: hrs(12), featured: true,
    desc: 'A minimalist alpine skyline at golden hour, printed on a clean regular tee.',
    overlay: G(`
      <circle cx="78" cy="-58" r="34" fill="#e7a23f"/>
      <path d="M-175,60 L-70,-55 L-5,30 L70,-78 L175,60 Z" fill="none" stroke="#26323f" stroke-width="11" stroke-linejoin="round"/>
      <line x1="-185" y1="74" x2="185" y2="74" stroke="#26323f" stroke-width="8"/>
      <text x="0" y="135" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="40" letter-spacing="8" fill="#26323f">WILD &amp; FREE</text>`) },
  { key: 'lunar', name: 'Lunar Phases Tee', designer: 'Maison Verre', price: 215, discount: 28, ends: hrs(30), featured: true,
    desc: 'The phases of the moon traced in fine gold line-work across the chest.',
    overlay: G(`
      ${[-160, -80, 0, 80, 160].map((x, i) => {
        const cover = [1, 0.55, 0, -0.55, -1][i];
        return `<circle cx="${x}" cy="-20" r="34" fill="none" stroke="#caa14e" stroke-width="6"/>` +
          (cover !== 0 ? `<path d="M${x},${-54} A34,34 0 ${cover > 0 ? 1 : 0} ${cover > 0 ? 1 : 0} ${x},${14} A${34 * Math.abs(cover)},34 0 0 ${cover > 0 ? 0 : 1} ${x},${-54} Z" fill="#caa14e"/>` : '');
      }).join('')}
      <text x="0" y="70" text-anchor="middle" font-family="serif" font-size="42" letter-spacing="14" fill="#7a6326">LUNAR</text>`) },
  { key: 'sunrays', name: 'Golden Hour Tee', designer: 'ÉLAN Atelier', price: 205, discount: 32, ends: hrs(40), featured: true,
    desc: 'A radiant sun emblem in warm gold — quietly beautiful on a regular-fit tee.',
    defs: `<radialGradient id="sun"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#e08a2c"/></radialGradient>`,
    overlay: G(`
      ${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const r1 = 60, r2 = 96; return `<line x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * r2}" y2="${Math.sin(a) * r2}" stroke="#e0962f" stroke-width="6" stroke-linecap="round"/>`; }).join('')}
      <circle cx="0" cy="0" r="48" fill="url(#sun)"/>
      <text x="0" y="150" text-anchor="middle" font-family="serif" font-size="40" letter-spacing="8" fill="#9a6a1f">GOLDEN HOUR</text>`) },
  { key: 'wave', name: 'Tide Tee', designer: 'Corso', price: 215, discount: 26, ends: hrs(34), featured: true,
    desc: 'A single cresting wave, drawn in deep indigo ink. Calm, elegant, regular fit.',
    defs: `<linearGradient id="wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5fb0"/><stop offset="1" stop-color="#0e2a55"/></linearGradient>`,
    overlay: G(`
      <path d="M-180,40 C-120,-60 -40,-70 10,-20 C50,18 110,30 180,-30 C150,60 60,100 -20,80 C-90,64 -150,80 -180,40 Z" fill="url(#wv)"/>
      <circle cx="-8" cy="-18" r="10" fill="#eaf2ff"/><circle cx="40" cy="6" r="7" fill="#eaf2ff"/><circle cx="-60" cy="34" r="6" fill="#eaf2ff"/>
      <text x="0" y="120" text-anchor="middle" font-family="serif" font-size="46" letter-spacing="12" fill="#143157">TIDE</text>`) },
  { key: 'wildflower', name: 'Wildflower Tee', designer: 'Lune', price: 200, discount: 24, ends: hrs(46), featured: false,
    desc: 'A delicate hand-drawn wildflower stem. Understated and lovely.',
    overlay: G(`
      <line x1="0" y1="100" x2="0" y2="-60" stroke="#4e7a3a" stroke-width="6"/>
      ${[0, 60, 120, 180, 240, 300].map((d) => { const a = d * Math.PI / 180; return `<ellipse cx="${Math.cos(a) * 38}" cy="${-60 + Math.sin(a) * 38}" rx="20" ry="34" fill="#e58fb0" transform="rotate(${d} ${Math.cos(a) * 38} ${-60 + Math.sin(a) * 38})"/>`; }).join('')}
      <circle cx="0" cy="-60" r="16" fill="#f4d24a"/>
      <path d="M0,30 q-34,-18 -54,6" fill="none" stroke="#4e7a3a" stroke-width="5"/><path d="M0,60 q34,-18 54,6" fill="none" stroke="#4e7a3a" stroke-width="5"/>
      <text x="0" y="150" text-anchor="middle" font-family="serif" font-size="36" letter-spacing="6" fill="#3f5e30">BLOOM</text>`) },
  // 😄 funny
  { key: 'office', name: '"Out of Office" Tee', designer: 'Off Duty Co.', price: 150, discount: 45, ends: hrs(8), featured: false,
    desc: 'A motivational tee for the unmotivated. Pairs well with a hammock.',
    overlay: G(text(['OUT OF', 'OFFICE'], { size: 96, weight: 900 }) + `<text x="0" y="115" text-anchor="middle" font-family="sans-serif" font-size="34" letter-spacing="4" fill="#b54b4b">— permanently —</text>`) },
  { key: 'coffee', name: '"Coffee & Chaos" Tee', designer: 'Off Duty Co.', price: 145, discount: 50, ends: hrs(6), featured: false,
    desc: 'Scientifically proven* to make you 200% more functional before 9am. (*not proven.)',
    overlay: G(`
      <g transform="translate(0 -70)"><path d="M-44,-26 h70 v34 a35,35 0 0 1 -70,0 Z" fill="none" stroke="#3a2a1c" stroke-width="8"/><path d="M26,-18 a20,20 0 0 1 0,34" fill="none" stroke="#3a2a1c" stroke-width="8"/><path d="M-26,-46 q8,-12 0,-22 M-2,-46 q8,-12 0,-22 M22,-46 q8,-12 0,-22" fill="none" stroke="#a98" stroke-width="5"/></g>
      ${text(['POWERED BY', 'COFFEE & CHAOS'], { size: 50, weight: 900, fill: '#3a2a1c' })}`) },
  { key: 'overthinker', name: '"Overthinker" Tee', designer: 'Off Duty Co.', price: 145, discount: 42, ends: hrs(26), featured: false,
    desc: 'For those who already imagined 14 outcomes of buying this. Just get it.',
    overlay: G(text(['PROFESSIONAL', 'OVERTHINKER'], { size: 60, weight: 900 }) + `<text x="0" y="120" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#777">...but what if I don't?</text>`) },
  { key: 'nap', name: '"Nap Champion" Tee', designer: 'Off Duty Co.', price: 140, discount: 38, ends: hrs(15), featured: false,
    desc: 'Undefeated since birth. Engineered for elite-level horizontal performance.',
    overlay: G(`
      <g transform="translate(0 -78)"><path d="M-30,-30 h60 v14 a30,30 0 0 1 -60,0 Z" fill="#d9a93f"/><path d="M30,-26 a16,16 0 0 1 0,26 M-30,-26 a16,16 0 0 0 0,26" fill="none" stroke="#d9a93f" stroke-width="7"/><rect x="-10" y="6" width="20" height="16" fill="#d9a93f"/><rect x="-24" y="22" width="48" height="9" fill="#d9a93f"/></g>
      ${text(['NAP', 'CHAMPION'], { size: 78, weight: 900 })}`) },
  { key: '404', name: '"404 Motivation" Tee', designer: 'Off Duty Co.', price: 145, discount: 48, ends: hrs(10), featured: false,
    desc: 'Error 404: the motivation you were looking for could not be found.',
    overlay: G(text(['404', 'MOTIVATION', 'NOT FOUND'], { size: 64, weight: 900, fill: '#1c1c22' })) },
  { key: 'pretend', name: '"Pretend It\'s Cool" Tee', designer: 'Off Duty Co.', price: 140, discount: 44, ends: hrs(22), featured: false,
    desc: 'A minimalist statement piece. The statement being: imagination is free.',
    overlay: G(`<rect x="-150" y="-90" width="300" height="180" rx="10" fill="none" stroke="#222" stroke-width="5" stroke-dasharray="14 10"/>` + text(['pretend this', 'is a really', 'cool design'], { size: 50, weight: 700, fill: '#333', font: 'serif' })) },
];

function buildSvg(d) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    (d.defs ? `<defs>${d.defs}</defs>` : '') +
    `<image href="${PHOTO}" x="0" y="0" width="${W}" height="${H}"/>${d.overlay}</svg>`;
}

async function run() {
  fs.mkdirSync(DESIGNS, { recursive: true });

  // remove existing Shirts first
  const cur = await (await fetch(API + '?category=Shirts')).json();
  for (const p of cur.products) {
    await fetch(API + '?id=' + p.id, { method: 'DELETE', headers: { 'x-seller-token': TOKEN } });
  }
  console.log(`Removed ${cur.products.length} old shirts.`);

  let ok = 0;
  for (const d of designs) {
    fs.writeFileSync(path.join(DESIGNS, d.key + '.svg'), buildSvg(d));
    const product = {
      category: 'Shirts', name: d.name, designer: d.designer, price: d.price,
      stock: 40, sizes: ['S', 'M', 'L', 'XL'], colors: ['White'], // regular sizes only
      description: d.desc, image: `/designs/${d.key}.svg`, featured: !!d.featured,
      sale: { active: true, discountPct: d.discount, endsAt: d.ends },
    };
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN }, body: JSON.stringify(product) });
    const j = await r.json();
    if (j.ok) { ok++; console.log('✓', d.name, `(−${d.discount}%)`); } else console.log('✗', d.name, j.error);
  }
  console.log(`\nAdded ${ok}/${designs.length} printed-tee designs — all on sale, regular sizes only.`);
}
run();
