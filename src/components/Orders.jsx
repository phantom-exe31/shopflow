import { useEffect, useState } from 'react'
import { api, money } from '../lib/api.js'

export const statusColor = { Processing: 'text-amber-300', Shipped: 'text-ice', Delivered: 'text-emerald-300', Cancelled: 'text-red-300' }

export function OrderCard({ o, children }) {
  return (
    <article className="rounded-xl border border-white/5 bg-slate p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold">Order #{o.id}</span>
        <span className="text-muted">{new Date(o.created_at).toLocaleString()}</span>
        {children || <span className={statusColor[o.status]}>{o.status}</span>}
      </div>
      <ul className="mt-3 space-y-1 text-sm text-muted">{o.items.map((i) => <li key={i.product_id} className="flex justify-between"><span>{i.qty} × {i.name}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
      <p className="mt-3 flex justify-between border-t border-white/10 pt-3 font-bold"><span>Total</span><span>{money(o.total)}</span></p>
      <p className="mt-2 text-xs text-muted">Deliver to {o.shipping?.name}, {o.shipping?.address} · {o.shipping?.phone}</p>
    </article>
  )
}

export default function Orders({ user }) {
  const [orders, setOrders] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => { api.listMyOrders(user).then(setOrders).catch((e) => setErr(e.message)) }, [user])
  if (err) return <p className="text-red-300" role="alert">{err}</p>
  if (!orders) return <p className="text-muted">Loading…</p>
  if (!orders.length) return <p className="text-muted">You have no orders yet.</p>
  return <div className="space-y-4">{orders.map((o) => <OrderCard key={o.id} o={o} />)}</div>
}
