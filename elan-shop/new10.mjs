const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';

async function run() {
  // remove ALL products (every shirt + every hat)
  const all = await (await fetch(API)).json();
  for (const p of all.products) await fetch(API + '?id=' + p.id, { method: 'DELETE', headers: { 'x-seller-token': TOKEN } });
  console.log(`Removed ${all.products.length} products (all shirts + hats).`);

  let n = 0;
  for (let i = 0; i < 10; i++) {
    const price = 220 + (i % 6) * 15;            // start 220–295 ₪
    const target = 125 + (i % 5) * 9;            // final 125–161 ₪
    const discountPct = Math.round((1 - target / price) * 100); // ~40–48%
    await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN },
      body: JSON.stringify({
        category: 'Shirts', name: `Graphic Tee #${i + 1}`, designer: 'ÉLAN Atelier',
        price, stock: 40, sizes: ['S', 'M', 'L', 'XL'], colors: ['White'],
        description: 'Premium cotton tee with an original ÉLAN graphic print.',
        image: `/shirts/tee-${i}.jpeg`, featured: i < 6,
        sale: { active: true, rolling: true, windowHours: 2, discountPct }, // auto-renewing 2-hour flash sale
      }) });
    n++; console.log(`👕 Graphic Tee #${i + 1}  ₪${price} → ₪${Math.round(price * (1 - discountPct / 100))}  (−${discountPct}%)`);
  }
  console.log(`\nAdded ${n} shirts with auto-renewing 2-hour sales.`);
}
run();
