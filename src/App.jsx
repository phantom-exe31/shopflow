import { useCallback, useEffect, useState } from 'react'
import { api, money } from './lib/api.js'
import { read, write } from './lib/store.js'
import Shop from './components/Shop.jsx'
import Cart from './components/Cart.jsx'
import Orders from './components/Orders.jsx'
import Admin from './components/Admin.jsx'
import Auth from './components/Auth.jsx'

export default function App() {
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [view, setView] = useState('shop')
  const [cart, setCart] = useState(() => { const c = read('sf_cart', {}); return c && typeof c === 'object' ? c : {} }) // productId -> qty
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => { try { setProducts(await api.listProducts()) } catch (e) { setError(e.message) } }, [])
  useEffect(() => { refresh().then(() => setReady(true)) }, [refresh])
  useEffect(() => api.onAuth(setUser), [])
  useEffect(() => write('sf_cart', cart), [cart])

  const count = Object.values(cart).reduce((s, n) => s + n, 0)
  const lines = Object.entries(cart).map(([id, qty]) => ({ p: products.find((p) => p.id === Number(id)), qty })).filter((l) => l.p)
  const total = lines.reduce((s, l) => s + Math.round(l.p.price * 100) * l.qty, 0) / 100

  const add = (p) => setCart((c) => (p.stock > (c[p.id] || 0) ? { ...c, [p.id]: (c[p.id] || 0) + 1 } : c))
  const setQty = (p, n) => setCart((c) => {
    const { [p.id]: _, ...rest } = c
    return n <= 0 ? rest : { ...rest, [p.id]: Math.min(n, p.stock) }
  })
  const clear = () => setCart({})

  const signOut = async () => { await api.signOut(); setUser(null); setView('shop') }
  const nav = [['shop', 'Shop'], ['cart', `Cart (${count})`], ...(user ? [['orders', 'My orders']] : []), ...(user?.role === 'admin' ? [['admin', 'Admin']] : [])]

  if (!ready) return <p className="p-8 text-muted">Loading…</p>
  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Shop<span className="text-electric">Flow</span></h1>
        <div className="flex items-center gap-3 text-sm">
          {api.mode === 'demo' && <span className="rounded-full bg-electric/15 px-3 py-1 text-ice">Demo store</span>}
          {user ? <><span className="text-muted">{user.email}</span><button onClick={signOut} className="text-muted hover:text-cloud">Sign out</button></>
            : <button onClick={() => setView('auth')} className="rounded-lg border border-electric px-3 py-1 text-ice">Sign in</button>}
        </div>
      </header>
      <nav className="mt-5 flex flex-wrap gap-2" aria-label="Main">
        {nav.map(([k, label]) => <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={`rounded-lg px-4 py-1.5 text-sm ${view === k ? 'bg-electric text-white' : 'text-muted hover:text-cloud'}`}>{label}</button>)}
      </nav>
      {error && <p className="mt-4 text-sm text-red-300" role="alert">{error}</p>}
      <div className="mt-6">
        {view === 'shop' && <Shop products={products} cart={cart} onAdd={add} />}
        {view === 'cart' && <Cart lines={lines} total={total} user={user} onQty={setQty} onSignIn={() => setView('auth')} onPlaced={async () => { clear(); await refresh(); setView('orders') }} />}
        {view === 'orders' && user && <Orders user={user} />}
        {view === 'admin' && user?.role === 'admin' && <Admin products={products} onChange={refresh} />}
        {view === 'auth' && <Auth onDone={() => setView('shop')} onUser={setUser} />}
      </div>
      <footer className="mt-12 text-center text-xs text-muted">Demo store by Phantom.exe. Payments are simulated; no card details are collected and nobody is charged. Total in cart: {money(total)}</footer>
    </div>
  )
}
