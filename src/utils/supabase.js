import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

// Convert JS camelCase → DB snake_case
export const toDb = (entry) => ({
  id:              entry.id,
  type:            entry.type,
  description:     entry.description,
  category:        entry.category,
  amount:          entry.amount,
  currency:        entry.currency || 'IDR',
  original_amount: entry.originalAmount ?? entry.amount,
  fx_rate:         entry.fxRate ?? null,
  month:           entry.month,
  year:            entry.year,
  note:            entry.note || '',
})

// Convert DB snake_case → JS camelCase
export const fromDb = (row) => ({
  id:             row.id,
  type:           row.type,
  description:    row.description,
  category:       row.category,
  amount:         Number(row.amount),
  currency:       row.currency || 'IDR',
  originalAmount: row.original_amount != null ? Number(row.original_amount) : Number(row.amount),
  fxRate:         row.fx_rate != null ? Number(row.fx_rate) : undefined,
  month:          row.month,
  year:           row.year,
  note:           row.note || '',
})
