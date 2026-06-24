const API = 'http://localhost:8095/api/products';
const TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';
const hrs = (h) => new Date(Date.now() + h * 3600_000).toISOString();
const img = (s) => `https://picsum.photos/seed/${encodeURIComponent(s)}/700/900`;

const shirts = [
  // ✨ fantastically beautiful
  { name: 'Aurora Hand-Painted Silk Shirt', designer: 'Lune', price: 680, stock: 8, featured: true,
    sizes: ['XS','S','M','L','XL'], colors: ['Aurora','Midnight'],
    description: 'Each shirt is individually hand-painted in shifting aurora tones on liquid mulberry silk. No two are alike.',
    image: img('aurorashirt'), sale: { active: true, discountPct: 30, endsAt: hrs(20) } },
  { name: 'Renaissance Botanical Shirt', designer: 'Maison Verre', price: 590, stock: 10, featured: true,
    sizes: ['S','M','L','XL'], colors: ['Ivory','Olive'],
    description: 'Archival botanical illustrations woven into a crisp cotton-poplin. Old-world romance, modern cut.',
    image: img('botanicalshirt'), sale: { active: true, discountPct: 25, endsAt: hrs(40) } },
  { name: 'Golden Hour Linen Shirt', designer: 'ÉLAN Atelier', price: 520, stock: 14, featured: true,
    sizes: ['S','M','L','XL'], colors: ['Sunlit','Sand'],
    description: 'Featherweight European linen dyed in a warm golden-hour gradient. The softest thing you will own.',
    image: img('goldenhourshirt'), sale: { active: true, discountPct: 35, endsAt: hrs(12) } },
  { name: 'Marble Drape Shirt', designer: 'Corso', price: 640, stock: 7, featured: true,
    sizes: ['XS','S','M','L'], colors: ['Carrara','Onyx'],
    description: 'Sculptural draping inspired by Carrara marble veins — printed on fluid Italian satin.',
    image: img('marbleshirt'), sale: { active: true, discountPct: 28, endsAt: hrs(30) } },
  // 😄 funny
  { name: 'The Essential White Tee', designer: 'ÉLAN Basics', price: 180, stock: 50, featured: false,
    sizes: ['XS','S','M','L','XL','XXL'], colors: ['White'],
    description: 'The one shirt that goes with everything and judges nothing. Worn here by an extremely confident gentleman.',
    image: '/tee-essential.jpg', sale: { active: true, discountPct: 40, endsAt: hrs(18) } },
  { name: '"Out of Office. Permanently."', designer: 'Off Duty Co.', price: 150, stock: 40, featured: false,
    sizes: ['S','M','L','XL','XXL'], colors: ['Vintage Black','Faded Sand'],
    description: 'A motivational tee for the unmotivated. Pairs well with a hammock and zero responsibilities.',
    image: img('outofofficetee'), sale: { active: true, discountPct: 45, endsAt: hrs(8) } },
  { name: 'Powered by Coffee & Chaos', designer: 'Off Duty Co.', price: 140, stock: 45, featured: false,
    sizes: ['S','M','L','XL'], colors: ['Espresso','Cream'],
    description: 'Scientifically proven* to make you 200% more functional before 9am. (*not actually proven.)',
    image: img('coffeechaostee'), sale: { active: true, discountPct: 50, endsAt: hrs(6) } },
  { name: 'Professional Overthinker', designer: 'Off Duty Co.', price: 145, stock: 38, featured: false,
    sizes: ['XS','S','M','L','XL'], colors: ['Slate','White'],
    description: 'For those who have already imagined 14 outcomes of buying this shirt. Just get it. You’ll be fine.',
    image: img('overthinkertee'), sale: { active: true, discountPct: 42, endsAt: hrs(26) } },
  { name: 'Nap Champion 🏆', designer: 'Off Duty Co.', price: 135, stock: 60, featured: false,
    sizes: ['S','M','L','XL','XXL'], colors: ['Cloud Grey','Navy'],
    description: 'Undefeated since birth. Buttery-soft cotton engineered for elite-level horizontal performance.',
    image: img('napchampiontee'), sale: { active: true, discountPct: 38, endsAt: hrs(15) } },
];

let ok = 0;
for (const s of shirts) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-seller-token': TOKEN },
    body: JSON.stringify({ category: 'Shirts', ...s }),
  });
  const d = await res.json();
  if (d.ok) { ok++; console.log('✓', s.name, `(−${s.sale.discountPct}%)`); }
  else console.log('✗', s.name, d.error);
}
console.log(`\nAdded ${ok}/${shirts.length} shirts — all on sale.`);
