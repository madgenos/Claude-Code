import { useState, useEffect } from 'react'
import { X, Plus, ArrowRight } from 'lucide-react'
import { fmtIDR } from '../utils/currency'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const CURRENT_YEAR = new Date().getFullYear()

const REVENUE_CATEGORIES = [
  'Freelance', 'Consulting', 'Sales', 'Affiliate', 'Subscription',
  'Coaching', 'Course', 'Digital Products', 'Advertising', 'Other',
]
const EXPENSE_CATEGORIES = [
  'Software & Tools', 'Marketing', 'Equipment', 'Hosting', 'Contractors',
  'Education', 'Travel', 'Office', 'Subscriptions', 'Taxes & Fees', 'Other',
]

const DEFAULT_FORM = {
  type: 'revenue',
  description: '',
  category: '',
  amount: '',
  currency: 'IDR',
  fxRate: '',
  month: new Date().getMonth(),
  year: CURRENT_YEAR,
  note: '',
}

function Field({ label, hint, error, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</label>
        {hint && <span className="text-slate-600 text-xs">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function EntryPanel({ editEntry, onAdd, onUpdate, onClose, currentYear }) {
  const [form, setForm]     = useState(DEFAULT_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (editEntry) {
      setForm({
        ...editEntry,
        amount:  String(editEntry.originalAmount ?? editEntry.amount),
        fxRate:  editEntry.fxRate ? String(editEntry.fxRate) : '',
        currency: editEntry.currency || 'IDR',
      })
    } else {
      setForm({ ...DEFAULT_FORM, year: currentYear, month: new Date().getMonth() })
    }
    setErrors({})
  }, [editEntry, currentYear])

  const categories = form.type === 'revenue' ? REVENUE_CATEGORIES : EXPENSE_CATEGORIES

  const set = (field, val) => {
    setForm(f => ({ ...f, [field]: val }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: null }))
  }

  // Compute IDR preview for USD entries
  const amountNum  = parseFloat(form.amount) || 0
  const fxRateNum  = parseFloat(form.fxRate) || 0
  const amountIDR  = form.currency === 'USD' ? amountNum * fxRateNum : amountNum
  const showPreview = form.currency === 'USD' && amountNum > 0 && fxRateNum > 0

  const validate = () => {
    const errs = {}
    if (!form.description.trim()) errs.description = 'Required'
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      errs.amount = 'Enter a valid amount'
    if (!form.category) errs.category = 'Select a category'
    if (form.currency === 'USD') {
      if (!form.fxRate || isNaN(Number(form.fxRate)) || Number(form.fxRate) <= 0)
        errs.fxRate = 'Enter the USD → IDR rate (e.g. 16500)'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const originalAmount = parseFloat(form.amount)
    const fxRate = form.currency === 'USD' ? parseFloat(form.fxRate) : undefined
    const amountInIDR = form.currency === 'USD'
      ? originalAmount * fxRate
      : originalAmount

    const entry = {
      ...form,
      amount: amountInIDR,
      originalAmount,
      fxRate,
      currency: form.currency,
      month: Number(form.month),
      year: Number(form.year),
    }

    if (editEntry) {
      onUpdate({ ...entry, id: editEntry.id })
    } else {
      onAdd(entry)
    }
  }

  const isRevenue = form.type === 'revenue'
  const accentGreen = isRevenue
    ? 'bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400'
    : 'bg-red-500/20 border-2 border-red-500 text-red-400'

  const years = [CURRENT_YEAR - 1, CURRENT_YEAR, CURRENT_YEAR + 1]

  return (
    <div className="fixed right-0 top-0 h-full w-full sm:w-[460px] bg-slate-900 border-l border-slate-800 z-50 flex flex-col shadow-2xl animate-slide-up overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-800 flex-shrink-0">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {editEntry ? 'Edit Entry' : 'Add Entry'}
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">All amounts stored in IDR</p>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
        >
          <X size={18} />
        </button>
      </div>

      {/* Scrollable form */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4 sm:space-y-5">

        {/* Type */}
        <Field label="Type">
          <div className="grid grid-cols-2 gap-2">
            {['revenue', 'expense'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => { set('type', t); set('category', '') }}
                className={`py-3 rounded-xl text-sm font-semibold capitalize transition-all ${
                  form.type === t
                    ? t === 'revenue'
                      ? 'bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400'
                      : 'bg-red-500/20 border-2 border-red-500 text-red-400'
                    : 'bg-slate-800 border-2 border-transparent text-slate-400 hover:border-slate-600'
                }`}
              >
                {t === 'revenue' ? '↑ Revenue' : '↓ Expense'}
              </button>
            ))}
          </div>
        </Field>

        {/* Description */}
        <Field label="Description" error={errors.description}>
          <input
            type="text"
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder={isRevenue ? 'e.g. Client project payment' : 'e.g. Canva subscription'}
            className={`w-full bg-slate-800 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
              errors.description
                ? 'border-red-500 focus:ring-red-500/30'
                : 'border-slate-700 focus:ring-emerald-500/30 focus:border-emerald-500/50'
            }`}
          />
        </Field>

        {/* Category */}
        <Field label="Category" error={errors.category}>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => set('category', cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  form.category === cat
                    ? isRevenue
                      ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-400'
                      : 'bg-red-500/20 border border-red-500 text-red-400'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </Field>

        {/* Currency */}
        <Field label="Currency">
          <div className="grid grid-cols-2 gap-2">
            {['IDR', 'USD'].map(cur => (
              <button
                key={cur}
                type="button"
                onClick={() => set('currency', cur)}
                className={`py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  form.currency === cur
                    ? 'bg-violet-500/20 border-2 border-violet-500 text-violet-300'
                    : 'bg-slate-800 border-2 border-transparent text-slate-400 hover:border-slate-600'
                }`}
              >
                {cur === 'IDR' ? '🇮🇩 IDR' : '🇺🇸 USD'}
              </button>
            ))}
          </div>
        </Field>

        {/* Amount + FX Rate */}
        <div className={`space-y-3 ${form.currency === 'USD' ? 'bg-slate-800/50 rounded-xl p-4 border border-slate-700/50' : ''}`}>
          <Field
            label={form.currency === 'IDR' ? 'Amount (IDR)' : 'Amount (USD)'}
            error={errors.amount}
          >
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                {form.currency === 'IDR' ? 'Rp' : '$'}
              </span>
              <input
                type="number"
                value={form.amount}
                onChange={e => set('amount', e.target.value)}
                placeholder={form.currency === 'IDR' ? '5.000.000' : '500'}
                step="any"
                min="0"
                className={`w-full bg-slate-800 border rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                  errors.amount
                    ? 'border-red-500 focus:ring-red-500/30'
                    : 'border-slate-700 focus:ring-emerald-500/30 focus:border-emerald-500/50'
                }`}
              />
            </div>
          </Field>

          {form.currency === 'USD' && (
            <Field label="FX Rate (1 USD = ? IDR)" error={errors.fxRate} hint="e.g. 16500">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={form.fxRate}
                  onChange={e => set('fxRate', e.target.value)}
                  placeholder="16500"
                  step="any"
                  min="0"
                  className={`w-full bg-slate-800 border rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                    errors.fxRate
                      ? 'border-red-500 focus:ring-red-500/30'
                      : 'border-slate-700 focus:ring-violet-500/30 focus:border-violet-500/50'
                  }`}
                />
              </div>
            </Field>
          )}

          {/* IDR preview */}
          {showPreview && (
            <div className="flex items-center gap-2 text-sm bg-slate-800 rounded-lg px-3 py-2.5">
              <span className="text-slate-400">${amountNum.toLocaleString()}</span>
              <ArrowRight size={12} className="text-slate-600" />
              <span className="font-semibold text-emerald-400">{fmtIDR(amountIDR)}</span>
              <span className="text-slate-600 text-xs ml-auto">stored in IDR</span>
            </div>
          )}
        </div>

        {/* Month & Year */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Month">
            <select
              value={form.month}
              onChange={e => set('month', Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all cursor-pointer"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>
          </Field>
          <Field label="Year">
            <select
              value={form.year}
              onChange={e => set('year', Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all cursor-pointer"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </Field>
        </div>

        {/* Note */}
        <Field label="Note" hint="optional">
          <textarea
            value={form.note}
            onChange={e => set('note', e.target.value)}
            placeholder="Any extra details..."
            rows={2}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all resize-none"
          />
        </Field>
      </form>

      {/* Footer */}
      <div className="px-4 sm:px-6 py-4 border-t border-slate-800 flex gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className={`flex-1 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg ${
            isRevenue
              ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20'
              : 'bg-red-500 hover:bg-red-400 shadow-red-500/20'
          }`}
        >
          <Plus size={16} />
          {editEntry ? 'Update' : 'Add'} {isRevenue ? 'Revenue' : 'Expense'}
        </button>
      </div>
    </div>
  )
}
