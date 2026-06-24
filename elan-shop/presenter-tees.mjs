import fs from 'node:fs';
import path from 'node:path';
import { D, items } from './art-tees.mjs';

const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
const PUB = '/var/www/boutique/public';
const DES = path.join(PUB, 'designs');
const TW = 1290, TH = 1415, CX = 645, CY = 735; // chest centre on the presenter photo
const PHOTO = `data:image/jpeg;base64,${fs.readFileSync(path.join(PUB, 'tee-essential.jpg')).toString('base64')}`;

// shared gradient/filter defs used by the designs
const DEFS = `
 <linearGradient id="vis" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3ea5"/><stop offset="1" stop-color="#2ad3ff"/></linearGradient>
 <linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#42e8e0"/><stop offset="1" stop-color="#ff77c8"/></linearGradient>
 <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a2a"/><stop offset="1" stop-color="#e85d04"/></linearGradient>
 <linearGradient id="sg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset=".5" stop-color="#ff2e93"/><stop offset="1" stop-color="#7b2ff7"/></linearGradient>
 <radialGradient id="psy" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffe14d"/><stop offset=".5" stop-color="#19c3c3"/><stop offset="1" stop-color="#ff3ea5"/></radialGradient>
 <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

// print each design on a rounded graphic plate on the chest so EVERY design is clearly visible
function svg(art, dark) {
  const plate = dark ? '#14141c' : '#f5f2ec';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TW} ${TH}"><defs>${DEFS}${art.defs || ''}` +
    `<filter id="ds2" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="9" flood-color="#000" flood-opacity="0.30"/></filter></defs>` +
    `<image href="${PHOTO}" x="0" y="0" width="${TW}" height="${TH}"/>` +
    `<g transform="translate(${CX} ${CY}) scale(0.86)" filter="url(#ds2)">` +
    `<rect x="-238" y="-280" width="476" height="560" rx="30" fill="${plate}"/>${art.art}</g></svg>`;
}

async function run() {
  fs.mkdirSync(DES, { recursive: true });
  const cur = await (await fetch(API + '?category=Shirts')).json();
  for (const p of cur.products) await fetch(API + '?id=' + p.id, { method: 'DELETE', headers: { 'x-seller-token': TOKEN } });
  console.log(`Removed ${cur.products.length} flat-mockup shirts.`);

  let n = 0;
  for (const it of items) {
    const key = it.key.replace('a-', 'pr-');
    fs.writeFileSync(path.join(DES, key + '.svg'), svg(it.art, it.dark));
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN },
      body: JSON.stringify({ category: 'Shirts', name: it.name, designer: it.designer, price: it.price, stock: 40,
        sizes: ['S', 'M', 'L', 'XL'], colors: ['White'], description: it.desc + ' Shown on our model.',
        image: `/designs/${key}.svg`, featured: n < 5, sale: { active: true, discountPct: it.discount, endsAt: it.ends } }) });
    const j = await r.json(); if (j.ok) { n++; console.log('👕', it.name); } else console.log('✗', it.name, j.error);
  }
  console.log(`\nPrinted ${n} designs onto the presenter.`);
}
run();
