import { useState } from 'react'
import { money } from '../lib/api.js'

export default function Shop({ products, cart, onAdd }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [sort, setSort] = useState('name')
  const [inStock, setInStock] = useState(false)
  const cats = ['All', ...new Set(products.map((p) => p.category))]
  const shown = products
    .filter((p) => (cat === 'All' || p.category === cat) && (!inStock || p.stock > 0) && (p.name + ' ' + p.description).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : a.name.localeCompare(b.name)))
  const sel = 'rounded-lg border border-white/10 bg-slate px-3 py-2 text-sm'

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className={sel + ' w-full sm:w-64'} />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category" className={sel}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className={sel}>
          <option value="name">Name A–Z</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />In stock only</label>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => {
          const left = p.stock - (cart[p.id] || 0)
          return (
            <article key={p.id} className="flex flex-col rounded-xl border border-white/5 bg-slate p-4">
              <div className="text-5xl" aria-hidden="true">{p.emoji}</div>
              <h2 className="mt-3 font-medium leading-snug">{p.name}</h2>
              <p className="mt-1 flex-1 text-xs text-muted">{p.description}</p>
              <p className="mt-3 text-lg font-bold">{money(p.price)}</p>
              <p className={`text-xs ${p.stock < 1 ? 'text-red-300' : p.stock <= 5 ? 'text-amber-300' : 'text-muted'}`}>{p.stock < 1 ? 'Sold out' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
              <button onClick={() => onAdd(p)} disabled={left < 1} className="mt-3 rounded-lg bg-electric py-2 text-sm font-medium text-white disabled:opacity-40">{p.stock < 1 ? 'Sold out' : left < 1 ? 'Max in cart' : 'Add to cart'}</button>
            </article>
          )
        })}
        {shown.length === 0 && <p className="col-span-full text-muted">No products match your filters.</p>}
      </div>
    </div>
  )
}
