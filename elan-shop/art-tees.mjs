import fs from 'node:fs';
import path from 'node:path';

const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
const DES = '/var/www/boutique/public/designs';
const hrs = (h) => new Date(Date.now() + h * 3600_000).toISOString();
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const F = 'Arial, Helvetica, sans-serif', MONO = 'Consolas, "Courier New", monospace';

// flat t-shirt silhouette, centred print at (500,560)
const TEE = 'M335,150 C360,140 380,138 392,150 C420,196 580,196 608,150 C620,138 640,140 665,150 L835,250 C852,262 856,280 847,298 L788,424 C780,442 760,446 746,434 L726,418 L726,930 C726,953 711,968 688,968 L312,968 C289,968 274,953 274,930 L274,418 L254,434 C240,446 220,442 212,424 L153,298 C144,280 148,262 165,250 Z';

function tee(shirt, collar, design, light) {
  const bg = light ? ['#efe9df', '#ddd5c8'] : ['#f0ece4', '#dcd4c6'];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1100">
  <defs>
    <radialGradient id="bg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient>
    <linearGradient id="fab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shirt}"/><stop offset="1" stop-color="${collar}"/></linearGradient>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    ${design.defs || ''}
  </defs>
  <rect width="1000" height="1100" fill="url(#bg)"/>
  <ellipse cx="500" cy="980" rx="300" ry="42" fill="#000" opacity=".10"/>
  <path d="${TEE}" fill="url(#fab)" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
  <path d="M392,150 C420,196 580,196 608,150" fill="none" stroke="${collar}" stroke-width="12" opacity=".8"/>
  <path d="M386,158 C418,206 582,206 614,158" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="3"/>
  <g transform="translate(500 560)">${design.art}</g>
</svg>`;
}

const ring = (n, r, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2, i)).join('');

// ---------------- the 10 designs (origin-centred, ~±210) ----------------
export const D = {
  samurai: {
    defs: `<linearGradient id="vis" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3ea5"/><stop offset="1" stop-color="#2ad3ff"/></linearGradient>`,
    art: `
      ${ring(6, 0, (a, i) => `<text x="${Math.cos(a) * 175}" y="${Math.sin(a) * 150}" text-anchor="middle" font-family="${F}" font-size="46" fill="#2ad3ff" opacity=".12">${['電', '武', '士', '道', '魂', '刃'][i]}</text>`)}
      <path d="M-110,-40 C-110,-150 110,-150 110,-40 C110,80 60,150 0,160 C-60,150 -110,80 -110,-40 Z" fill="#0e0e16" stroke="#2ad3ff" stroke-width="3"/>
      <path d="M-150,-120 C-80,-150 -40,-120 -20,-150 M150,-120 C80,-150 40,-120 20,-150" fill="none" stroke="#ff3ea5" stroke-width="9" stroke-linecap="round" filter="url(#glow)"/>
      <rect x="-86" y="-30" width="172" height="26" rx="13" fill="url(#vis)" filter="url(#glow)"/>
      <path d="M-70,40 L70,40 L52,96 L-52,96 Z" fill="#15151f" stroke="#ff3ea5" stroke-width="2"/>
      ${ring(5, 0, (_, i) => `<line x1="${-40 + i * 20}" y1="52" x2="${-40 + i * 20}" y2="86" stroke="#2ad3ff" stroke-width="3" opacity=".7"/>`)}
      <text x="0" y="200" text-anchor="middle" font-family="${F}" font-weight="800" font-size="30" letter-spacing="10" fill="#2ad3ff">RONIN</text>` },
  controller: {
    defs: `<linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#42e8e0"/><stop offset="1" stop-color="#ff77c8"/></linearGradient>`,
    art: `
      ${ring(7, 0, (a, i) => `<g transform="translate(${Math.cos(a) * 150 - 0} ${-150 + Math.sin(i) * 14})"><circle r="14" fill="#ff77c8"/>${ring(6, 0, (b) => `<ellipse cx="${Math.cos(b) * 22}" cy="${Math.sin(b) * 22}" rx="9" ry="16" fill="#ffd24d" transform="rotate(${b * 57} ${Math.cos(b) * 22} ${Math.sin(b) * 22})"/>`)}<circle r="9" fill="#fff"/></g>`)}
      <path d="M-120,-60 C-90,-120 -60,-130 -40,-150 M120,-60 C90,-120 60,-130 40,-150 M0,-70 C0,-120 0,-140 0,-160" fill="none" stroke="#42e8e0" stroke-width="6"/>
      <rect x="-170" y="-30" width="340" height="150" rx="60" fill="#2a2350" stroke="url(#vg)" stroke-width="4"/>
      <g fill="#42e8e0"><rect x="-120" y="20" width="22" height="64"/><rect x="-141" y="41" width="64" height="22"/></g>
      ${ring(4, 0, (a) => `<circle cx="${110 + Math.cos(a) * 30}" cy="${50 + Math.sin(a) * 30}" r="13" fill="#ff77c8"/>`)}
      <circle cx="0" cy="52" r="9" fill="#ffd24d"/><circle cx="-26" cy="52" r="9" fill="#ffd24d"/>
      <text x="0" y="180" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="30" letter-spacing="4" fill="#ff77c8">PLAY x GROW</text>` },
  loading: {
    art: `
      <text x="0" y="-70" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="84" letter-spacing="4" fill="#f5f5f5">LOADING</text>
      <text x="150" y="-70" font-family="${MONO}" font-weight="700" font-size="84" fill="#39ff88">...</text>
      <rect x="-210" y="10" width="420" height="52" rx="6" fill="none" stroke="#f5f5f5" stroke-width="3"/>
      <rect x="-203" y="17" width="386" height="38" fill="#39ff88" filter="url(#glow)"/>
      <rect x="183" y="17" width="14" height="38" fill="#0e0e0e"/>
      <rect x="150" y="9" width="34" height="20" fill="#39ff88" opacity=".55"/><rect x="120" y="46" width="40" height="14" fill="#39ff88" opacity=".4"/>
      <text x="0" y="135" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="46" fill="#39ff88">99%</text>` },
  mug: {
    art: `
      ${ring(4, 0, (_, i) => `<g opacity="${0.5 - i * 0.1}" transform="translate(${-150 - i * 36} ${-30 - i * 18})"><circle r="${26 - i * 3}" fill="#cfc7b8"/></g>`)}
      <rect x="-70" y="-70" width="150" height="150" rx="16" fill="#f2ead6" stroke="#1c1c1c" stroke-width="6"/>
      <path d="M80,-40 a44,44 0 0 1 0,88" fill="none" stroke="#1c1c1c" stroke-width="14"/>
      <rect x="-70" y="-70" width="150" height="34" rx="8" fill="#d8413a"/>
      <path d="M-44,-2 l26,24 M-18,-2 l-26,24 M18,-2 l26,24 M44,-2 l-26,24" stroke="#1c1c1c" stroke-width="7" stroke-linecap="round"/>
      <path d="M-30,44 q35,26 70,0" fill="none" stroke="#1c1c1c" stroke-width="7" stroke-linecap="round"/>
      <circle cx="-120" cy="120" r="30" fill="#fff" stroke="#1c1c1c" stroke-width="6"/><circle cx="120" cy="120" r="30" fill="#fff" stroke="#1c1c1c" stroke-width="6"/>
      <rect x="-150" y="150" width="64" height="30" rx="12" fill="#1c1c1c"/><rect x="86" y="150" width="64" height="30" rx="12" fill="#1c1c1c"/>
      <text x="0" y="-110" text-anchor="middle" font-family="${F}" font-weight="900" font-size="34" fill="#d8413a">NOT TODAY</text>` },
  hello: {
    art: `
      <text x="0" y="-30" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="68" letter-spacing="2" fill="#39ff88" filter="url(#glow)">HELLO</text>
      <text x="0" y="48" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="68" letter-spacing="2" fill="#39ff88" filter="url(#glow)">WORLD</text>
      ${ring(8, 0, (_, i) => `<rect x="${-150 + i * 40}" y="60" width="14" height="${40 + (i % 3) * 34}" rx="7" fill="#39ff88" opacity=".85"/>`)}
      ${ring(6, 0, (_, i) => `<circle cx="${-130 + i * 52}" cy="${150 + (i % 2) * 26}" r="6" fill="#39ff88"/>`)}
      <text x="0" y="210" text-anchor="middle" font-family="${MONO}" font-size="22" letter-spacing="6" fill="#1f8f4f">> SYSTEM ONLINE_</text>` },
  astronaut: {
    art: `
      ${ring(26, 0, (a, i) => `<circle cx="${Math.cos(a * 3 + i) * (60 + i * 5)}" cy="${Math.sin(a * 2 + i) * (60 + i * 4) - 10}" r="${i % 5 === 0 ? 3 : 1.6}" fill="#fff" opacity=".5"/>`)}
      <path d="M-150,90 A150,150 0 1 1 90,150 A120,120 0 1 0 -150,90 Z" fill="#d4af37" opacity=".9"/>
      <g transform="translate(-30 30)"><circle r="34" fill="#15151c" stroke="#fff" stroke-width="3"/><circle r="22" fill="none" stroke="#d4af37" stroke-width="3"/>
        <rect x="-26" y="20" width="52" height="56" rx="14" fill="#15151c" stroke="#fff" stroke-width="3"/></g>
      <line x1="-4" y1="44" x2="150" y2="-120" stroke="#fff" stroke-width="2.5"/>
      <path d="M150,-150 l10,28 28,2 -22,20 8,28 -24,-16 -24,16 8,-28 -22,-20 28,-2 Z" fill="#d4af37" filter="url(#glow)"/>
      <text x="0" y="210" text-anchor="middle" font-family="${F}" font-size="26" letter-spacing="8" fill="#d4af37">STARCATCHER</text>` },
  tiger: {
    defs: `<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a2a"/><stop offset="1" stop-color="#e85d04"/></linearGradient>`,
    art: `
      ${ring(10, 0, (a, i) => `<circle cx="${Math.cos(a) * (150 + (i % 3) * 18)}" cy="${Math.sin(a) * (120 + (i % 3) * 16)}" r="${6 + (i % 4) * 4}" fill="${i % 3 ? '#8a2be2' : '#ff8a2a'}" opacity=".8"/>`)}
      <path d="M-120,-90 L-70,-30 -130,-10 Z M120,-90 L70,-30 130,-10 Z" fill="url(#tg)"/>
      <path d="M-110,-30 C-130,60 -70,150 0,150 C70,150 130,60 110,-30 C70,-70 -70,-70 -110,-30 Z" fill="url(#tg)" stroke="#1c1c1c" stroke-width="4"/>
      <path d="M-70,-20 q-30,10 -44,40 M70,-20 q30,10 44,40 M-86,30 q-24,4 -40,24 M86,30 q24,4 40,24" stroke="#1c1c1c" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M-58,10 l34,8 -34,12 Z M58,10 l-34,8 34,12 Z" fill="#1c1c1c"/>
      <circle cx="-34" cy="18" r="9" fill="#1c1c1c"/><circle cx="34" cy="18" r="9" fill="#1c1c1c"/>
      <path d="M0,60 q-22,16 -44,6 M0,60 q22,16 44,6 M0,55 L-14,80 14,80 Z" fill="#fff" stroke="#1c1c1c" stroke-width="4"/>
      <text x="0" y="205" text-anchor="middle" font-family="${F}" font-weight="900" font-size="34" letter-spacing="6" fill="#fff">UNTAMED</text>` },
  synth: {
    defs: `<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff05a"/><stop offset=".5" stop-color="#ff4da8"/><stop offset="1" stop-color="#b026ff"/></linearGradient>
      <linearGradient id="sg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset=".5" stop-color="#ff2e93"/><stop offset="1" stop-color="#7b2ff7"/></linearGradient>`,
    art: `
      <clipPath id="sun"><rect x="-150" y="-170" width="300" height="170"/></clipPath>
      <g clip-path="url(#sun)"><circle cx="0" cy="0" r="150" fill="url(#sg2)" filter="url(#glow)"/>
      ${ring(6, 0, (_, i) => `<rect x="-150" y="${-40 + i * 22}" width="300" height="${10 + i * 2}" fill="#15131f"/>`)}</g>
      <line x1="-210" y1="0" x2="210" y2="0" stroke="#ff2e93" stroke-width="4"/>
      ${ring(7, 0, (_, i) => `<line x1="-210" y1="${i * (i + 4)}" x2="210" y2="${i * (i + 4)}" stroke="#7b2ff7" stroke-width="2" opacity=".8"/>`)}
      ${ring(11, 0, (_, i) => `<line x1="0" y1="0" x2="${-300 + i * 60}" y2="190" stroke="#7b2ff7" stroke-width="2" opacity=".7"/>`)}
      <g fill="#15131f"><rect x="-190" y="-30" width="10" height="40"/><path d="M-185,-60 l-22,14 22,8 -18,12 18,8 -16,12 16,6" stroke="#15131f" stroke-width="6" fill="none"/></g>
      <text x="0" y="210" text-anchor="middle" font-family="${F}" font-weight="800" font-size="34" letter-spacing="10" fill="#ff2e93">OUTRUN</text>` },
  tarot: {
    art: `
      <rect x="-150" y="-210" width="300" height="420" rx="14" fill="none" stroke="#d4af37" stroke-width="3"/>
      <rect x="-138" y="-198" width="276" height="396" rx="10" fill="none" stroke="#d4af37" stroke-width="1.2"/>
      ${ring(4, 0, (a) => `<circle cx="${Math.cos(a) * 0}" cy="0" r="0"/>`)}
      <text x="0" y="-165" text-anchor="middle" font-family="${F}" font-size="20" letter-spacing="6" fill="#d4af37">THE CREATOR</text>
      <circle cx="0" cy="-30" r="52" fill="none" stroke="#fff" stroke-width="2"/>
      <circle cx="0" cy="-30" r="30" fill="#fff" opacity=".22" filter="url(#glow)"/>
      ${ring(12, 0, (a) => `<line x1="${Math.cos(a) * 56}" y1="${-30 + Math.sin(a) * 56}" x2="${Math.cos(a) * 72}" y2="${-30 + Math.sin(a) * 72}" stroke="#d4af37" stroke-width="2"/>`)}
      <g stroke="#d4af37" stroke-width="3" fill="none">
        <rect x="-34" y="60" width="68" height="36" rx="6"/>
        <path d="M-26,60 V26 M-8,60 V18 M10,60 V18 M28,60 V26"/>
        <path d="M-26,26 q-10,-6 -16,4 M28,26 q10,-6 16,4"/></g>
      <text x="0" y="180" text-anchor="middle" font-family="${F}" font-size="30" fill="#d4af37">0</text>` },
  shades: {
    defs: `<radialGradient id="psy" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffe14d"/><stop offset=".5" stop-color="#19c3c3"/><stop offset="1" stop-color="#ff3ea5"/></radialGradient>`,
    art: `
      <rect x="-44" y="-44" width="88" height="14" rx="6" fill="#1c1c1c"/>
      <g><clipPath id="lz"><rect x="-200" y="-50" width="150" height="120" rx="30"/></clipPath>
        <rect x="-200" y="-50" width="150" height="120" rx="30" fill="url(#psy)"/>
        <g clip-path="url(#lz)"><path d="M-190,40 q40,-60 70,0 q-35,40 -70,0" fill="#1c1c1c"/>${ring(7, 0, (a) => `<circle cx="${-125 + Math.cos(a) * 50}" cy="${10 + Math.sin(a) * 50}" r="9" fill="#fff" opacity=".5"/>`)}<circle cx="-150" cy="-10" r="36" fill="none" stroke="#fff" stroke-width="4"/></g>
        <rect x="-200" y="-50" width="150" height="120" rx="30" fill="none" stroke="#1c1c1c" stroke-width="6"/></g>
      <g><clipPath id="rz"><rect x="50" y="-50" width="150" height="120" rx="30"/></clipPath>
        <rect x="50" y="-50" width="150" height="120" rx="30" fill="url(#psy)"/>
        <g clip-path="url(#rz)"><path d="M60,40 q40,-60 70,0 q-35,40 -70,0" fill="#1c1c1c"/>${ring(6, 0, (a, i) => `<rect x="${110 + Math.cos(a) * 44}" y="${10 + Math.sin(a) * 44}" width="16" height="16" fill="#1c1c1c" transform="rotate(${i * 30} ${110 + Math.cos(a) * 44} ${10 + Math.sin(a) * 44})"/>`)}</g>
        <rect x="50" y="-50" width="150" height="120" rx="30" fill="none" stroke="#1c1c1c" stroke-width="6"/></g>
      <line x1="-200" y1="-44" x2="-230" y2="-30" stroke="#1c1c1c" stroke-width="10" stroke-linecap="round"/><line x1="200" y1="-44" x2="230" y2="-30" stroke="#1c1c1c" stroke-width="10" stroke-linecap="round"/>
      <text x="0" y="150" text-anchor="middle" font-family="${F}" font-weight="900" font-size="36" letter-spacing="6" fill="#1c1c1c">SEE DIFFERENT</text>` },
};

export const items = [
  { key: 'a-samurai', name: 'Neon Ronin', designer: 'NEO/TOKYO', price: 210, discount: 35, ends: hrs(14), dark: true, art: D.samurai, desc: 'Cyberpunk samurai with a glowing neon visor and kanji aura. Vector print on a black tee.' },
  { key: 'a-controller', name: 'Play & Grow', designer: 'Vapor Club', price: 195, discount: 30, ends: hrs(26), dark: true, art: D.controller, desc: 'A retro gamepad blooming with vaporwave flowers. 16-bit nostalgia.' },
  { key: 'a-loading', name: 'Loading 99%', designer: 'Off Duty Co.', price: 175, discount: 45, ends: hrs(8), dark: true, art: D.loading, desc: 'Minimalist streetwear: a glitching loading bar stuck at 99%.' },
  { key: 'a-mug', name: 'Not Today', designer: 'Brewmood', price: 180, discount: 40, ends: hrs(12), dark: false, art: D.mug, desc: 'A furious rubber-hose coffee mug storming off. Retro cartoon graphic.' },
  { key: 'a-hello', name: 'Hello World', designer: 'NULL//VOID', price: 185, discount: 42, ends: hrs(10), dark: true, art: D.hello, desc: 'Matrix-green "Hello World" melting down your screen. Hacker tech-wear.' },
  { key: 'a-astronaut', name: 'Starcatcher', designer: 'Lune', price: 220, discount: 28, ends: hrs(36), dark: true, art: D.astronaut, desc: 'An astronaut fishing for stars from a golden crescent moon. Dot-work art.' },
  { key: 'a-tiger', name: 'Untamed', designer: 'HYPE LAB', price: 205, discount: 38, ends: hrs(16), dark: true, art: D.tiger, desc: 'A roaring tiger in aggressive spray-paint and splatter. Hypebeast graphic.' },
  { key: 'a-synth', name: 'Outrun', designer: 'NEO/TOKYO', price: 200, discount: 33, ends: hrs(22), dark: true, art: D.synth, desc: '80s synthwave neon-grid sunset with palms. Pure outrun energy.' },
  { key: 'a-tarot', name: 'The Creator', designer: 'Arcana', price: 225, discount: 26, ends: hrs(40), dark: true, art: D.tarot, desc: 'A mystical cyberpunk tarot card — a cybernetic hand holding light. Gold ink.' },
  { key: 'a-shades', name: 'See Different', designer: 'Pop Lab', price: 185, discount: 36, ends: hrs(18), dark: false, art: D.shades, desc: 'Retro shades reflecting a trippy psychedelic pop-art world.' },
];

async function run() {
  fs.mkdirSync(DES, { recursive: true });
  const cur = await (await fetch(API + '?category=Shirts')).json();
  for (const p of cur.products) await fetch(API + '?id=' + p.id, { method: 'DELETE', headers: { 'x-seller-token': TOKEN } });
  console.log(`Removed ${cur.products.length} old shirts.`);
  let n = 0;
  for (const it of items) {
    const svg = it.dark ? tee('#17171d', '#0d0d12', it.art, false) : tee('#f7f5f1', '#e6e1d8', it.art, true);
    fs.writeFileSync(path.join(DES, it.key + '.svg'), svg);
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN },
      body: JSON.stringify({ category: 'Shirts', name: it.name, designer: it.designer, price: it.price, stock: 40, sizes: ['S', 'M', 'L', 'XL'], colors: [it.dark ? 'Black' : 'White'], description: it.desc, image: `/designs/${it.key}.svg`, featured: n < 5, sale: { active: true, discountPct: it.discount, endsAt: it.ends } }) });
    const j = await r.json(); if (j.ok) { n++; console.log('👕', it.name, `−${it.discount}%`); } else console.log('✗', it.name, j.error);
  }
  console.log(`\nAdded ${n} vector graphic tees.`);
}
if (process.argv[1]?.endsWith('art-tees.mjs')) run();
