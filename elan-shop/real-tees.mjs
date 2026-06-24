const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
const hrs = (h) => new Date(Date.now() + h * 3600_000).toISOString();

// grid order (row-major, 5 cols): index → design
const DESIGNS = [
  { name: 'Summit', designer: 'ÉLAN Atelier', price: 215, disc: 30, h: 20, desc: 'Alpine compass crest — layered mountains and a winding river.' },
  { name: 'Play & Grow', designer: 'Vapor Club', price: 195, disc: 35, h: 14, desc: '16-bit retro gamepad blooming with pixel flowers.' },
  { name: 'Loading 99%', designer: 'Off Duty Co.', price: 175, disc: 45, h: 8, desc: 'A glitching loading bar stuck forever at 99%.' },
  { name: 'Not Today', designer: 'Brewmood', price: 180, disc: 40, h: 12, desc: 'A furious rubber-hose coffee mug storming off.' },
  { name: 'Hello World', designer: 'NULL//VOID', price: 185, disc: 42, h: 10, desc: 'Matrix-green "Hello World" dripping down the screen.' },
  { name: 'Starcatcher', designer: 'Lune', price: 220, disc: 28, h: 36, desc: 'An astronaut fishing for stars from a crescent moon.' },
  { name: 'Untamed', designer: 'HYPE LAB', price: 205, disc: 38, h: 16, desc: 'A roaring tiger in aggressive spray-paint splatter.' },
  { name: 'Outrun', designer: 'NEO/TOKYO', price: 200, disc: 33, h: 22, desc: '80s synthwave sunset, palms and a retro sports car.' },
  { name: 'The Creator', designer: 'Arcana', price: 225, disc: 26, h: 40, desc: 'A mystical tarot card — a cybernetic hand holding light.' },
  { name: 'See Different', designer: 'Pop Lab', price: 185, disc: 36, h: 18, desc: 'Retro shades reflecting a trippy psychedelic world.' },
];

async function post(p) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN }, body: JSON.stringify(p) });
  const j = await r.json(); if (!j.ok) console.log('  ✗', p.name, j.error);
  return j.ok;
}

async function run() {
  const cur = await (await fetch(API + '?category=Shirts')).json();
  for (const p of cur.products) await fetch(API + '?id=' + p.id, { method: 'DELETE', headers: { 'x-seller-token': TOKEN } });
  console.log(`Removed ${cur.products.length} old shirts.`);

  let n = 0;
  for (let i = 0; i < DESIGNS.length; i++) {
    const d = DESIGNS[i];
    for (const color of ['Black', 'White']) {
      const grid = color === 'Black' ? 'black' : 'white';
      await post({
        category: 'Shirts', name: `${d.name} — ${color} Tee`, designer: d.designer,
        price: d.price, stock: 40, sizes: ['S', 'M', 'L', 'XL'], colors: [color],
        description: `${d.desc} Printed on a premium ${color.toLowerCase()} tee.`,
        image: `grid:${grid}:${i}`, featured: i < 5 && color === 'Black',
        sale: { active: true, discountPct: d.disc, endsAt: hrs(d.h) },
      });
      n++; console.log(`👕 ${d.name} — ${color}`);
    }
  }
  console.log(`\nAdded ${n} products (10 designs × black + white), all on sale.`);
}
run();
