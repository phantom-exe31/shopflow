import { useState } from 'react'
import { api } from '../lib/api.js'

export default function Auth({ onDone, onUser }) {
  const [mode, setMode] = useState('in')
  const [f, setF] = useState({ email: '', password: '' })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const inp = 'mt-1 w-full rounded-lg border border-white/10 bg-slate px-4 py-2.5'

  if (api.mode === 'demo') return (
    <div className="mx-auto max-w-sm rounded-xl border border-white/10 bg-slate p-5">
      <h2 className="text-lg font-semibold">Demo sign-in</h2>
      <p className="mt-2 text-sm text-muted">No database is connected, so there are no real accounts or passwords. Pick a demo user; everything is stored only in this browser.</p>
      <button onClick={async () => { onUser(await api.signInDemo('customer')); onDone() }} className="mt-4 w-full rounded-lg bg-electric py-3 font-medium text-white">Continue as customer</button>
      <button onClick={async () => { onUser(await api.signInDemo('admin')); onDone() }} className="mt-3 w-full rounded-lg border border-electric py-3 font-medium text-ice">Continue as admin</button>
    </div>
  )

  async function submit(e) {
    e.preventDefault(); setMsg('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return setMsg('Enter a valid email.')
    if (f.password.length < 8) return setMsg('Password must be at least 8 characters.')
    setBusy(true)
    try {
      if (mode === 'in') { await api.signIn(f.email, f.password); onDone() }
      else { await api.signUp(f.email, f.password); setMsg('Account created. Check your email if confirmation is required, then sign in.'); setMode('in') }
    } catch (e2) { setMsg(e2.message) }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-sm space-y-4">
      <h2 className="text-lg font-semibold">{mode === 'in' ? 'Sign in' : 'Create account'}</h2>
      <label className="block text-sm text-muted">Email<input type="email" className={inp} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
      <label className="block text-sm text-muted">Password<input type="password" className={inp} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>
      {msg && <p className="text-sm text-ice" role="alert">{msg}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-electric py-3 font-medium text-white disabled:opacity-60">{mode === 'in' ? 'Sign in' : 'Create account'}</button>
      <button type="button" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg('') }} className="w-full text-sm text-muted hover:text-cloud">{mode === 'in' ? 'Need an account? Sign up' : 'Have an account? Sign in'}</button>
    </form>
  )
}
