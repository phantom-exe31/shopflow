// localStorage with an in-memory fallback if the browser blocks storage.
const mem = {}
export const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return k in mem ? mem[k] : d } }
export const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { mem[k] = v } }
export const remove = (k) => { try { localStorage.removeItem(k) } catch { delete mem[k] } }
