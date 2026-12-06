import { supabase } from './supabase.js'
import { local } from './local.js'
import { remote } from './remote.js'

export const api = supabase ? remote : local
export const money = (n) => '$' + Number(n).toFixed(2)
export const STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled']
