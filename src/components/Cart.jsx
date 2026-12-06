import { useState } from 'react'
import { api, money } from '../lib/api.js'

export default function Cart({ lines, total, user, onQty, onSignIn, onPlaced }) {
  const [step, setStep] = useState('cart') // cart -> checkout
  const [f, setF] = useState({ name: '', phone: '', address: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const inp = 'mt-1 w-full rounded-lg border border-white/10 bg-slate px-4 py-2.5'
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  if (!lines.length) return <p className="text-muted">Your cart is empty.</p>

  async function place(e) {
    e.preventDefault()
    if (f.name.trim().length < 2) return setErr('Enter your full name.')
    if (!/^[+\d][\d\s-]{6,}$/.test(f.phone.trim())) return setErr('Enter a valid phone number.')
    if (f.address.trim().length < 8) return setErr('Enter your delivery address.')
    setBusy(true); setErr('')
    try {
      await api.placeOrder(user, lines.map((l) => ({ id: l.p.id, qty: l.qty })), { name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim() })
      await onPlaced()
    } catch (e2) { setErr(e2.message) }
    setBusy(false)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <section>
        <ul className="divide-y divide-white/5 rounded-xl border border-white/5 bg-slate">
          {lines.map(({ p, qty }) => (
            <li key={p.id} className="flex items-center gap-3 p-4 text-sm">
              <span className="text-3xl" aria-hidden="true">{p.emoji}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{p.name}</span><span className="text-muted">{money(p.price)} each</span></span>
              {step === 'cart' ? (
                <span className="flex items-center gap-1">
                  <button aria-label={`Remove one ${p.name}`} onClick={() => onQty(p, qty - 1)} className="h-8 w-8 rounded border border-white/10">−</button>
                  <span className="w-7 text-center">{qty}</span>
                  <button aria-label={`Add one ${p.name}`} onClick={() => onQty(p, qty + 1)} disabled={qty >= p.stock} className="h-8 w-8 rounded border border-white/10 disabled:opacity-40">+</button>
                </span>
              ) : <span>× {qty}</span>}
              <span className="w-20 text-right font-medium">{money(p.price * qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between text-xl font-bold"><span>Total</span><span>{money(total)}</span></p>
      </section>

      <aside className="h-fit rounded-xl border border-white/5 bg-slate p-5">
        {step === 'cart' ? (
          user ? <button onClick={() => setStep('checkout')} className="w-full rounded-lg bg-electric py-3 font-medium text-white">Proceed to checkout</button>
            : <><p className="text-sm text-muted">Sign in to check out and track your orders.</p><button onClick={onSignIn} className="mt-3 w-full rounded-lg bg-electric py-3 font-medium text-white">Sign in</button></>
        ) : (
          <form onSubmit={place} noValidate className="space-y-3">
            <h2 className="font-semibold">Delivery details</h2>
            <label className="block text-sm text-muted">Full name<input className={inp} value={f.name} onChange={set('name')} autoComplete="name" /></label>
            <label className="block text-sm text-muted">Phone<input className={inp} value={f.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" /></label>
            <label className="block text-sm text-muted">Address<textarea rows="3" className={inp} value={f.address} onChange={set('address')} autoComplete="street-address" /></label>
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">Simulated payment: this is a demo. No card details are collected and nobody is charged.</p>
            {err && <p className="text-sm text-red-300" role="alert">{err}</p>}
            <button disabled={busy} className="w-full rounded-lg bg-electric py-3 font-medium text-white disabled:opacity-60">Place order ({money(total)})</button>
            <button type="button" onClick={() => setStep('cart')} className="w-full text-sm text-muted hover:text-cloud">Back to cart</button>
          </form>
        )}
      </aside>
    </div>
  )
}
