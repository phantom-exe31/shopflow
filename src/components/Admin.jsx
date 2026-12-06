import { useEffect, useState } from 'react'
import { api, money, STATUSES } from '../lib/api.js'
import { OrderCard } from './Orders.jsx'

const blank = { name: '', category: '', price: '', stock: '', emoji: '📦', description: '' }

function ProductForm({ initial, onDone, onCancel }) {
  const [f, setF] = useState(initial ? { ...initial, price: String(initial.price), stock: String(initial.stock) } : blank)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const inp = 'mt-1 w-full rounded-lg border border-white/10 bg-midnight px-3 py-2 text-cloud'

  async function submit(e) {
    e.preventDefault()
    const price = Number(f.price), stock = Number(f.stock)
    if (f.name.trim().length < 2) return setErr('Enter a product name.')
    if (f.category.trim().length < 2) return setErr('Enter a category.')
    if (!(price >= 0) || f.price === '') return setErr('Price must be 0 or more.')
    if (!Number.isInteger(stock) || stock < 0) return setErr('Stock must be a whole number, 0 or more.')
    try {
      await api.saveProduct({ ...(initial?.id ? { id: initial.id } : {}), name: f.name.trim(), category: f.category.trim(), price, stock, emoji: f.emoji.trim() || '📦', description: f.description.trim() })
      onDone()
    } catch (e2) { setErr(e2.message) }
  }
  return (
    <form onSubmit={submit} noValidate className="mb-6 grid gap-3 rounded-xl border border-white/10 bg-slate p-5 sm:grid-cols-2">
      <label className="text-sm text-muted sm:col-span-2">Name<input className={inp} value={f.name} onChange={set('name')} /></label>
      <label className="text-sm text-muted">Category<input className={inp} value={f.category} onChange={set('category')} /></label>
      <label className="text-sm text-muted">Emoji icon<input className={inp} value={f.emoji} onChange={set('emoji')} maxLength={4} /></label>
      <label className="text-sm text-muted">Price ($)<input className={inp} type="number" min="0" step="0.01" value={f.price} onChange={set('price')} /></label>
      <label className="text-sm text-muted">Stock<input className={inp} type="number" min="0" step="1" value={f.stock} onChange={set('stock')} /></label>
      <label className="text-sm text-muted sm:col-span-2">Description<textarea rows="2" className={inp} value={f.description} onChange={set('description')} /></label>
      {err && <p className="text-sm text-red-300 sm:col-span-2" role="alert">{err}</p>}
      <div className="flex gap-3 sm:col-span-2"><button className="rounded-lg bg-electric px-5 py-2 font-medium text-white">{initial ? 'Save changes' : 'Add product'}</button><button type="button" onClick={onCancel} className="text-sm text-muted hover:text-cloud">Cancel</button></div>
    </form>
  )
}

export default function Admin({ products, onChange }) {
  const [tab, setTab] = useState('orders')
  const [editing, setEditing] = useState(null)
  const [orders, setOrders] = useState(null)
  const [err, setErr] = useState('')
  const load = () => api.listAllOrders().then(setOrders).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [])

  async function setStatus(o, status) {
    setErr('')
    try { await api.updateOrderStatus(o.id, status); await load(); await onChange() } catch (e) { setErr(e.message) }
  }

  return (
    <div>
      <div className="mb-5 flex gap-2">
        {['orders', 'products'].map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-lg px-4 py-1.5 text-sm capitalize ${tab === t ? 'bg-electric text-white' : 'text-muted hover:text-cloud'}`}>{t}</button>)}
        {api.mode === 'demo' && <button onClick={async () => { if (window.confirm('Reset demo products and orders?')) { await api.resetDemo(); await onChange(); await load() } }} className="ml-auto text-sm text-muted hover:text-red-300">Reset demo data</button>}
      </div>
      {err && <p className="mb-4 text-sm text-red-300" role="alert">{err}</p>}

      {tab === 'orders' && (orders === null ? <p className="text-muted">Loading…</p> : orders.length === 0 ? <p className="text-muted">No orders yet.</p> : (
        <div className="space-y-4">{orders.map((o) => (
          <OrderCard key={o.id} o={o}>
            <select value={o.status} onChange={(e) => setStatus(o, e.target.value)} aria-label={`Status for order ${o.id}`} className="rounded-lg border border-white/10 bg-midnight px-2 py-1 text-sm">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </OrderCard>
        ))}</div>
      ))}

      {tab === 'products' && (
        <>
          {editing ? <ProductForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? null : editing} onCancel={() => setEditing(null)} onDone={async () => { setEditing(null); await onChange() }} />
            : <button onClick={() => setEditing('new')} className="mb-4 rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white">Add product</button>}
          <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate">
            <table className="w-full text-left text-sm">
              <thead className="text-muted"><tr>{['', 'Product', 'Category', 'Price', 'Stock', ''].map((h, i) => <th key={i} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
              <tbody>{products.map((p) => (
                <tr key={p.id} className="border-t border-white/5">
                  <td className="px-4 py-3 text-xl">{p.emoji}</td><td className="px-4 py-3">{p.name}</td><td className="px-4 py-3 text-muted">{p.category}</td>
                  <td className="px-4 py-3">{money(p.price)}</td><td className={`px-4 py-3 ${p.stock < 1 ? 'text-red-300' : ''}`}>{p.stock}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right"><button onClick={() => setEditing(p)} className="mr-3 text-ice hover:underline">Edit</button>
                    <button onClick={async () => { if (window.confirm(`Delete ${p.name}?`)) { try { await api.deleteProduct(p.id); await onChange() } catch (e) { setErr(e.message) } } }} className="text-red-300 hover:underline">Delete</button></td>
                </tr>))}</tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
