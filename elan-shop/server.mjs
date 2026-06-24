import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(__dirname, 'public');
const DATA = path.join(__dirname, 'data', 'products.json');
const PAYOUT = path.join(__dirname, 'data', 'payout.json');
const ORDERS = path.join(__dirname, 'data', 'orders.json');
const PORT = Number(process.env.PORT || 8095);
const SELLER_TOKEN = process.env.SELLER_TOKEN || 'boutique-admin';

export const CATEGORIES = ['Shirts', 'Hats'];

// ---------- storage ----------
function readProducts() {
  try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch { return null; }
}
function writeProducts(list) {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA, JSON.stringify(list, null, 2));
}
function id() { return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

// ---------- seed ----------
function seed() {
  const img = (s) => `https://picsum.photos/seed/${encodeURIComponent(s)}/700/900`;
  const now = Date.now();
  const demo = [
    { name: 'Wide-Brim Wool Hat', designer: 'ÉLAN Atelier', category: 'Hats', price: 320, sizes: ['S', 'M', 'L'], colors: ['Camel', 'Black'], stock: 12, description: 'Hand-finished Italian wool felt with a sculpted wide brim.', image: img('hat1'), featured: true, sale: { active: true, discountPct: 25, endsAt: new Date(now + 1000 * 60 * 60 * 26).toISOString() } },
    { name: 'Silk Oversized Shirt', designer: 'Maison Verre', category: 'Shirts', price: 540, sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Ivory', 'Sage'], stock: 20, description: 'Fluid mulberry-silk shirt with mother-of-pearl buttons.', image: img('shirt1'), featured: true, sale: { active: false } },
    { name: 'Tailored Wide Trousers', designer: 'ÉLAN Atelier', category: 'Pants', price: 460, sizes: ['34', '36', '38', '40'], colors: ['Charcoal', 'Cream'], stock: 9, description: 'High-rise tailored trousers with a fluid wide leg.', image: img('pants1'), featured: false, sale: { active: true, discountPct: 15, endsAt: new Date(now + 1000 * 60 * 60 * 72).toISOString() } },
    { name: 'Draped Midi Dress', designer: 'Lune', category: 'Dresses', price: 720, sizes: ['XS', 'S', 'M', 'L'], colors: ['Noir', 'Bordeaux'], stock: 6, description: 'Bias-cut satin midi with an asymmetric drape.', image: img('dress1'), featured: true, sale: { active: false } },
    { name: 'Structured Wool Blazer', designer: 'Maison Verre', category: 'Jackets', price: 890, sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['Black', 'Stone'], stock: 7, description: 'Sharp-shouldered double-breasted blazer in virgin wool.', image: img('jacket1'), featured: true, sale: { active: true, discountPct: 30, endsAt: new Date(now + 1000 * 60 * 60 * 10).toISOString() } },
    { name: 'Leather Ankle Boots', designer: 'Corso', category: 'Shoes', price: 610, sizes: ['37', '38', '39', '40', '41'], colors: ['Cognac', 'Black'], stock: 14, description: 'Hand-stitched calfskin boots with a stacked heel.', image: img('shoe1'), featured: false, sale: { active: false } },
    { name: 'Gold Statement Earrings', designer: 'Lune', category: 'Accessories', price: 240, sizes: ['One Size'], colors: ['Gold'], stock: 25, description: 'Sculptural 18k-gold-plated drop earrings.', image: img('acc1'), featured: false, sale: { active: true, discountPct: 20, endsAt: new Date(now + 1000 * 60 * 60 * 48).toISOString() } },
    { name: 'Cashmere Beanie', designer: 'ÉLAN Atelier', category: 'Hats', price: 180, sizes: ['One Size'], colors: ['Grey', 'Cream'], stock: 30, description: 'Ultra-soft ribbed pure-cashmere beanie.', image: img('hat2'), featured: false, sale: { active: false } },
  ];
  return demo.map((p) => ({ id: id(), createdAt: new Date().toISOString(), ...p }));
}

if (!readProducts()) writeProducts(seed());

// ---------- helpers ----------
function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(data);
}
function readBody(req, limit = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let b = '';
    req.on('data', (c) => { b += c; if (b.length > limit) { reject(new Error('payload too large')); req.destroy(); } });
    req.on('end', () => resolve(b));
  });
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };

function sanitizeProduct(input, existing) {
  const p = existing ? { ...existing } : { id: id(), createdAt: new Date().toISOString() };
  p.name = String(input.name || '').slice(0, 120).trim();
  p.designer = String(input.designer || '').slice(0, 80).trim();
  p.category = CATEGORIES.includes(input.category) ? input.category : 'Accessories';
  p.price = Math.max(0, Math.min(1e6, Number(input.price) || 0));
  p.sizes = Array.isArray(input.sizes) ? input.sizes.map((s) => String(s).slice(0, 12)).slice(0, 20) : [];
  p.colors = Array.isArray(input.colors) ? input.colors.map((s) => String(s).slice(0, 20)).slice(0, 20) : [];
  p.stock = Math.max(0, Math.min(100000, parseInt(input.stock, 10) || 0));
  p.description = String(input.description || '').slice(0, 1000);
  p.image = String(input.image || '').slice(0, 6 * 1024 * 1024); // data URL or http(s) URL
  p.image2 = String(input.image2 || '').slice(0, 6 * 1024 * 1024); // optional second photo
  p.fit = input.fit === 'contain' ? 'contain' : 'cover'; // 'contain' = show whole shirt (sleeves visible)
  p.featured = !!input.featured;
  const s = input.sale || {};
  p.sale = {
    active: !!s.active,
    discountPct: Math.max(0, Math.min(95, Number(s.discountPct) || 0)),
    endsAt: s.endsAt ? new Date(s.endsAt).toISOString() : null,
    rolling: !!s.rolling, // auto-renewing countdown
    windowHours: Math.max(0.1, Math.min(72, Number(s.windowHours) || 2)),
  };
  return p;
}

// ---------- server ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const authed = (req.headers['x-seller-token'] || '') === SELLER_TOKEN;

  try {
    // ---- API ----
    if (url.pathname === '/api/health') return send(res, 200, { ok: true });
    if (url.pathname === '/api/categories') return send(res, 200, { ok: true, categories: CATEGORIES });

    if (url.pathname === '/api/login' && req.method === 'POST') {
      const { token } = JSON.parse((await readBody(req)) || '{}');
      return send(res, 200, { ok: token === SELLER_TOKEN });
    }

    // ---- Seller payout details (masked; never stores full numbers/CVV) ----
    if (url.pathname === '/api/payout') {
      if (!authed) return send(res, 401, { ok: false, error: 'Seller authentication required' });
      if (req.method === 'GET') {
        let p = null; try { p = JSON.parse(fs.readFileSync(PAYOUT, 'utf8')); } catch {}
        return send(res, 200, { ok: true, payout: p });
      }
      if (req.method === 'POST') {
        const b = JSON.parse((await readBody(req)) || '{}');
        const method = b.method === 'paypal' ? 'paypal' : 'bank';
        const holder = String(b.holder || '').slice(0, 80).replace(/[<>]/g, '');
        const acct = String(b.account || '').replace(/[^0-9A-Za-z@._-]/g, '').slice(0, 40);
        const last4 = acct.slice(-4);
        const label = method === 'paypal' ? acct : 'Acct ••••' + last4; // store only a masked reference
        const payout = { method, holder, last4, label, updatedAt: new Date().toISOString() };
        fs.mkdirSync(path.dirname(PAYOUT), { recursive: true });
        fs.writeFileSync(PAYOUT, JSON.stringify(payout, null, 2));
        return send(res, 200, { ok: true, payout });
      }
    }

    // ---- Orders ----
    if (url.pathname === '/api/orders' && req.method === 'GET') {
      if (!authed) return send(res, 401, { ok: false, error: 'Seller authentication required' });
      let o = []; try { o = JSON.parse(fs.readFileSync(ORDERS, 'utf8')); } catch {}
      return send(res, 200, { ok: true, orders: o });
    }
    if (url.pathname === '/api/orders' && req.method === 'POST') {
      const b = JSON.parse((await readBody(req)) || '{}');
      const c = b.customer || {};
      if (!c.name || !c.email || !Array.isArray(b.items) || !b.items.length) return send(res, 422, { ok: false, error: 'Missing order details' });
      if ((Number(b.total) || 0) < 150) return send(res, 422, { ok: false, error: 'Minimum order is ₪150' });
      const digits = String(b.card?.number || '').replace(/\D/g, '');
      if (digits.length < 12) return send(res, 422, { ok: false, error: 'Invalid card number' });
      // PCI-safe: keep ONLY brand + last 4. Full PAN and CVV are never written to disk.
      const last4 = digits.slice(-4);
      const brand = /^4/.test(digits) ? 'Visa' : /^5/.test(digits) ? 'Mastercard' : /^3/.test(digits) ? 'Amex' : 'Card';
      let orders = []; try { orders = JSON.parse(fs.readFileSync(ORDERS, 'utf8')); } catch {}
      const order = {
        id: 'SP' + Date.now().toString(36).toUpperCase().slice(-6),
        customer: { name: String(c.name).slice(0, 80), email: String(c.email).slice(0, 120), address: String(c.address || '').slice(0, 200) },
        items: b.items.slice(0, 50).map((i) => ({ name: String(i.name).slice(0, 120), size: i.size || '', color: i.color || '', qty: Math.max(1, parseInt(i.qty, 10) || 1), price: Number(i.price) || 0 })),
        total: Number(b.total) || 0, payment: { brand, last4 }, status: 'PAID', createdAt: new Date().toISOString(),
      };
      orders.unshift(order);
      fs.mkdirSync(path.dirname(ORDERS), { recursive: true });
      fs.writeFileSync(ORDERS, JSON.stringify(orders.slice(0, 2000), null, 2));
      return send(res, 200, { ok: true, order: { id: order.id } });
    }

    if (url.pathname === '/api/products' && req.method === 'GET') {
      let list = readProducts() || [];
      const cat = url.searchParams.get('category');
      if (cat && cat !== 'All') list = list.filter((p) => p.category === cat);
      list.sort((a, b) => (b.featured - a.featured) || (new Date(b.createdAt) - new Date(a.createdAt)));
      return send(res, 200, { ok: true, products: list, categories: CATEGORIES });
    }

    if (url.pathname === '/api/products' && req.method === 'POST') {
      if (!authed) return send(res, 401, { ok: false, error: 'Seller authentication required' });
      const input = JSON.parse((await readBody(req)) || '{}');
      if (!input.name) return send(res, 422, { ok: false, error: 'Name is required' });
      const list = readProducts() || [];
      const idx = input.id ? list.findIndex((p) => p.id === input.id) : -1;
      const product = sanitizeProduct(input, idx >= 0 ? list[idx] : null);
      if (idx >= 0) list[idx] = product; else list.push(product);
      writeProducts(list);
      return send(res, 200, { ok: true, product });
    }

    if (url.pathname === '/api/products' && req.method === 'DELETE') {
      if (!authed) return send(res, 401, { ok: false, error: 'Seller authentication required' });
      const pid = url.searchParams.get('id');
      writeProducts((readProducts() || []).filter((p) => p.id !== pid));
      return send(res, 200, { ok: true });
    }

    // ---- static ----
    let file = url.pathname === '/' ? 'index.html' : url.pathname === '/seller' ? 'seller.html' : url.pathname.replace(/^\//, '');
    file = file.replace(/\.\./g, '');
    const full = path.join(PUBLIC, file);
    if (full.startsWith(PUBLIC) && fs.existsSync(full) && fs.statSync(full).isFile()) {
      const ext = path.extname(full);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache, must-revalidate' });
      return res.end(fs.readFileSync(full));
    }
    send(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    send(res, 500, { ok: false, error: String(err) });
  }
});

server.listen(PORT, () => console.log(`👗 Boutique running on http://localhost:${PORT}  (seller token: ${SELLER_TOKEN})`));
