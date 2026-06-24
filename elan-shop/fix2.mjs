const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
// #7 -> tee-6.jpeg, #10 -> tee-9.jpeg : show the whole shirt (sleeves visible)
const CONTAIN = ['/shirts/tee-6.jpeg', '/shirts/tee-9.jpeg'];

async function run() {
  const { products } = await (await fetch(API + '?category=Shirts')).json();
  for (const p of products) {
    const name = p.name.replace(/\s*#\d+\s*/g, '').trim() || 'Graphic Tee'; // drop the "#N"
    const fit = CONTAIN.includes(p.image) ? 'contain' : 'cover';
    await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN },
      body: JSON.stringify({ ...p, name, fit }) });
    console.log((fit === 'contain' ? '🖼️ ' : '   ') + name + '  ' + p.image + (fit === 'contain' ? '  (full shirt)' : ''));
  }
  console.log('\nRenamed (no #) and set full-shirt fit on the two tees.');
}
run();
