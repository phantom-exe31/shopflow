// Demo backend: everything lives in this browser. Prices and stock are re-checked here,
// never trusted from the cart, mirroring what the Supabase function does on the server.
import { read, remove, write } from './store.js'

const SEED = [
  ['Wireless Earbuds', 'Electronics', 25, 30, '🎧', 'Bluetooth earbuds with a charging case.'],
  ['Solar Power Bank', 'Electronics', 28, 18, '🔋', '10,000mAh, charges from the sun or the wall.'],
  ['Phone Stand', 'Electronics', 6, 50, '📱', 'Adjustable desk stand for phones and tablets.'],
  ['Canvas Backpack', 'Fashion', 24, 22, '🎒', 'Water-resistant, fits a 15-inch laptop.'],
  ['Running Sneakers', 'Fashion', 38, 15, '👟', 'Lightweight everyday trainers.'],
  ['Cotton T-Shirt', 'Fashion', 9, 60, '👕', 'Soft 100% cotton, several sizes.'],
  ['Ceramic Mug Set', 'Home', 14, 25, '☕', 'Set of four 300ml mugs.'],
  ['LED Desk Lamp', 'Home', 17, 20, '💡', 'Dimmable lamp with USB charging port.'],
  ['Throw Blanket', 'Home', 16, 0, '🛋️', 'Warm fleece blanket (currently sold out).'],
  ['Notebook Pack', 'Stationery', 5, 80, '📓', 'Three A5 hardcover notebooks.'],
  ['Gel Pen Set', 'Stationery', 4, 70, '🖊️', '12 smooth-writing gel pens.'],
  ['Scientific Calculator', 'Stationery', 15, 12, '🧮', 'Approved for school exams.'],
]
const seed = () => SEED.map(([name, category, price, stock, emoji, description], i) => ({ id: i + 1, name, category, price, stock, emoji, description }))
const products = () => { let p = read('sf_products', null); if (!p) { p = seed(); write('sf_products', p) } return p }
const orders = () => read('sf_orders', [])
const c100 = (n) => Math.round(n * 100)

export const local = {
  mode: 'demo',
  onAuth(cb) { cb(read('sf_user', null)); return () => {} },
  async signInDemo(role) {
    const u = { id: 'demo-' + role, email: `${role}@demo.local`, role }
    write('sf_user', u); return u
  },
  async signOut() { remove('sf_user') },
  async listProducts() { return products() },

  async placeOrder(user, items, shipping) {
    if (!user) throw new Error('Sign in to place an order.')
    if (!items.length) throw new Error('Your cart is empty.')
    const ps = products(); const lines = []; let total = 0
    for (const it of items) {
      const p = ps.find((x) => x.id === it.id)
      if (!p) throw new Error('A product in your cart no longer exists.')
      if (!Number.isInteger(it.qty) || it.qty < 1 || p.stock < it.qty) throw new Error(`Not enough stock for ${p.name}.`)
      lines.push({ product_id: p.id, name: p.name, price: p.price, qty: it.qty }); total += c100(p.price) * it.qty
    }
    lines.forEach((l) => { ps.find((p) => p.id === l.product_id).stock -= l.qty })
    write('sf_products', ps)
    const all = orders()
    const order = { id: (all.at(-1)?.id || 1000) + 1, user_id: user.id, email: user.email, items: lines, total: total / 100, status: 'Processing', shipping, created_at: new Date().toISOString() }
    write('sf_orders', [...all, order]); return order
  },
  async listMyOrders(user) { return orders().filter((o) => o.user_id === user.id).sort((a, b) => b.id - a.id) },
  async listAllOrders() { return orders().sort((a, b) => b.id - a.id) },

  async updateOrderStatus(id, status) {
    const all = orders(); const o = all.find((x) => x.id === id)
    if (!o) throw new Error('Order not found.')
    if (status === 'Cancelled' && o.status !== 'Cancelled') { // put stock back
      const ps = products()
      o.items.forEach((l) => { const p = ps.find((x) => x.id === l.product_id); if (p) p.stock += l.qty })
      write('sf_products', ps)
    }
    o.status = status; write('sf_orders', all)
  },
  async saveProduct(p) {
    const ps = products()
    if (p.id) Object.assign(ps.find((x) => x.id === p.id), p)
    else ps.push({ ...p, id: Math.max(0, ...ps.map((x) => x.id)) + 1 })
    write('sf_products', ps)
  },
  async deleteProduct(id) { write('sf_products', products().filter((p) => p.id !== id)) },
  async resetDemo() { remove('sf_products'); remove('sf_orders') },
}
