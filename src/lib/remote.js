// Supabase backend. Security lives in the database: Row Level Security plus the
// place_order() function, which recalculates prices and stock on the server.
import { supabase } from './supabase.js'

const fail = (error) => { if (error) throw new Error(error.message) }
const role = async (id) => {
  const { data } = await supabase.from('profiles').select('role').eq('id', id).maybeSingle()
  return data?.role || 'customer'
}

export const remote = {
  mode: 'supabase',
  onAuth(cb) {
    const resolve = async (s) => cb(s ? { id: s.user.id, email: s.user.email, role: await role(s.user.id) } : null)
    supabase.auth.getSession().then(({ data }) => resolve(data.session))
    // Defer the lookup: calling Supabase inside this callback directly can deadlock.
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setTimeout(() => resolve(s), 0))
    return () => data.subscription.unsubscribe()
  },
  async signIn(email, password) { fail((await supabase.auth.signInWithPassword({ email, password })).error) },
  async signUp(email, password) { fail((await supabase.auth.signUp({ email, password })).error) },
  async signOut() { await supabase.auth.signOut() },
  async listProducts() { const { data, error } = await supabase.from('products').select('*').order('name'); fail(error); return data },
  async placeOrder(_user, items, shipping) {
    const { data, error } = await supabase.rpc('place_order', { p_items: items.map((i) => ({ id: i.id, qty: i.qty })), p_shipping: shipping })
    fail(error); return data
  },
  async listMyOrders(user) { const { data, error } = await supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }); fail(error); return data },
  async listAllOrders() { const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false }); fail(error); return data },
  async updateOrderStatus(id, status) { fail((await supabase.from('orders').update({ status }).eq('id', id)).error) },
  async saveProduct(p) {
    const { id, ...rest } = p
    fail((id ? await supabase.from('products').update(rest).eq('id', id) : await supabase.from('products').insert(rest)).error)
  },
  async deleteProduct(id) { fail((await supabase.from('products').delete().eq('id', id)).error) },
}
