import { useState, useEffect } from 'react'
import { X, Plus } from 'lucide-react'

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
  month: new Date().getMonth(),
  year: CURRENT_YEAR,
  note: '',
}

export default function EntryPanel({ editEntry, onAdd, onUpdate, onClose, currentYear }) {
  const [form, setForm] = useState(DEFAULT_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (editEntry) {
      setForm({ ...editEntry, amount: String(editEntry.amount) })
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

  const validate = () => {
    const errs = {}
    if (!form.description.trim()) errs.description = 'Required'
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) errs.amount = 'Enter a valid amount'
    if (!form.category) errs.category = 'Required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const entry = {
      ...form,
      amount: parseFloat(form.amount),
      month: Number(form.month),
      year: Number(form.year),
    }
    if (editEntry) {
      onUpdate({ ...entry, id: editEntry.id })
    } else {
      onAdd(entry)
    }
  }

  const years = [CURRENT_YEAR - 1, CURRENT_YEAR, CURRENT_YEAR + 1]

  return (
    <div className="fixed right-0 top-0 h-full w-full sm:w-[440px] bg-slate-900 border-l border-slate-800 z-50 flex flex-col shadow-2xl animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {editEntry ? 'Edit Entry' : 'Add Entry'}
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            {editEntry ? 'Update this record' : 'Record a revenue or expense item'}
          </p>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
        >
          <X size={18} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {/* Type toggle */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Type
          </label>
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
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Description *
          </label>
          <input
            type="text"
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder={form.type === 'revenue' ? 'e.g. Client project payment' : 'e.g. Canva subscription'}
            className={`w-full bg-slate-800 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
              errors.description
                ? 'border-red-500 focus:ring-red-500/30'
                : 'border-slate-700 focus:ring-emerald-500/30 focus:border-emerald-500/50'
            }`}
          />
          {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Category *
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => set('category', cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  form.category === cat
                    ? form.type === 'revenue'
                      ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-400'
                      : 'bg-red-500/20 border border-red-500 text-red-400'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category}</p>}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Amount (USD) *
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">$</span>
            <input
              type="number"
              value={form.amount}
              onChange={e => set('amount', e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className={`w-full bg-slate-800 border rounded-xl pl-8 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                errors.amount
                  ? 'border-red-500 focus:ring-red-500/30'
                  : 'border-slate-700 focus:ring-emerald-500/30 focus:border-emerald-500/50'
              }`}
            />
          </div>
          {errors.amount && <p className="text-red-400 text-xs mt-1">{errors.amount}</p>}
        </div>

        {/* Month & Year */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Month
            </label>
            <select
              value={form.month}
              onChange={e => set('month', Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all cursor-pointer"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Year
            </label>
            <select
              value={form.year}
              onChange={e => set('year', Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all cursor-pointer"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Note <span className="text-slate-600 font-normal normal-case">(optional)</span>
          </label>
          <textarea
            value={form.note}
            onChange={e => set('note', e.target.value)}
            placeholder="Any extra details..."
            rows={2}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all resize-none"
          />
        </div>
      </form>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-800 flex gap-3">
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
            form.type === 'revenue'
              ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20'
              : 'bg-red-500 hover:bg-red-400 shadow-red-500/20'
          }`}
        >
          <Plus size={16} />
          {editEntry ? 'Update' : 'Add'} {form.type === 'revenue' ? 'Revenue' : 'Expense'}
        </button>
      </div>
    </div>
  )
}
