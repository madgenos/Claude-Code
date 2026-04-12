import { useState } from 'react'
import { ChevronDown, ChevronRight, Trash2, Pencil } from 'lucide-react'
import { fmtIDR } from '../utils/currency'

function ProfitCell({ value }) {
  if (value === 0) return <span className="text-slate-500">—</span>
  const color = value > 0 ? 'text-emerald-400' : 'text-red-400'
  const sign  = value > 0 ? '+' : '-'
  return <span className={color}>{sign}{fmtIDR(value)}</span>
}

function EntryRow({ entry, onDelete, onEdit }) {
  const isRevenue = entry.type === 'revenue'
  const displayAmount = entry.originalAmount ?? entry.amount
  const currency = entry.currency || 'IDR'

  return (
    <tr className="border-t border-slate-800/50 group animate-slide-up">
      <td className="py-2 sm:py-2.5 pl-8 sm:pl-10 pr-2 sm:pr-3">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isRevenue ? 'bg-emerald-400' : 'bg-red-400'}`} />
          <span className="text-slate-300 text-xs sm:text-sm">{entry.description}</span>
        </div>
        {currency === 'USD' && entry.fxRate && (
          <p className="text-slate-500 text-xs pl-3.5 mt-0.5">
            ${displayAmount.toLocaleString()} × {entry.fxRate.toLocaleString()} = {fmtIDR(entry.amount)}
          </p>
        )}
        {entry.note && <p className="text-slate-500 text-xs pl-3.5 mt-0.5">{entry.note}</p>}
      </td>
      {/* Category — hidden on mobile to save space */}
      <td className="py-2 sm:py-2.5 px-2 sm:px-3 hidden sm:table-cell">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-block px-2 py-0.5 rounded-md text-xs bg-slate-800 text-slate-400">
            {entry.category}
          </span>
          {currency === 'USD' && (
            <span className="inline-block px-1.5 py-0.5 rounded-md text-xs bg-violet-900/40 text-violet-400 border border-violet-800/50">
              USD
            </span>
          )}
        </div>
      </td>
      <td className="py-2 sm:py-2.5 px-2 sm:px-3 text-right">
        <span className={`text-xs sm:text-sm font-medium ${isRevenue ? 'text-emerald-400' : 'text-red-400'}`}>
          {isRevenue ? '+' : '-'}{fmtIDR(entry.amount)}
        </span>
      </td>
      {/* Edit/Delete: always visible on mobile, hover-only on desktop */}
      <td className="py-2 sm:py-2.5 pl-1 sm:pl-3 pr-2 sm:pr-4">
        <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(entry)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 active:bg-blue-500/20 transition-all"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDelete(entry.id)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 active:bg-red-500/20 transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  )
}

function MonthRow({ data, onDeleteEntry, onEditEntry }) {
  const [expanded, setExpanded] = useState(false)
  const hasEntries = data.entries.length > 0
  const isEmpty    = data.revenue === 0 && data.expenses === 0
  const profitPct  = data.revenue > 0
    ? ((data.profit / data.revenue) * 100).toFixed(0)
    : null

  return (
    <>
      <tr
        onClick={() => hasEntries && setExpanded(e => !e)}
        className={`border-t border-slate-800 transition-all ${
          hasEntries ? 'cursor-pointer hover:bg-slate-800/40 active:bg-slate-800/60' : ''
        } ${isEmpty ? 'opacity-40' : ''}`}
      >
        <td className="py-3 sm:py-4 pl-3 sm:pl-4 pr-2 sm:pr-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {hasEntries
              ? expanded
                ? <ChevronDown size={14} className="text-slate-400 flex-shrink-0" />
                : <ChevronRight size={14} className="text-slate-400 flex-shrink-0" />
              : <span className="w-3.5" />
            }
            <span className="font-semibold text-sm text-slate-200">{data.month}</span>
            {hasEntries && (
              <span className="text-xs text-slate-500 hidden sm:inline">
                {data.entries.length} item{data.entries.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </td>
        <td className="py-3 sm:py-4 px-2 sm:px-3 text-right">
          {data.revenue > 0
            ? <span className="text-emerald-400 font-medium text-xs sm:text-sm">{fmtIDR(data.revenue)}</span>
            : <span className="text-slate-700">—</span>
          }
        </td>
        <td className="py-3 sm:py-4 px-2 sm:px-3 text-right">
          {data.expenses > 0
            ? <span className="text-red-400 font-medium text-xs sm:text-sm">{fmtIDR(data.expenses)}</span>
            : <span className="text-slate-700">—</span>
          }
        </td>
        <td className="py-3 sm:py-4 pl-2 sm:pl-3 pr-3 sm:pr-4 text-right">
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            {!isEmpty && (
              <>
                <span className="text-xs sm:text-sm"><ProfitCell value={data.profit} /></span>
                {profitPct !== null && (
                  <span className={`text-xs px-1 sm:px-1.5 py-0.5 rounded-md hidden sm:inline ${
                    data.profit >= 0
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : 'bg-red-500/10 text-red-500'
                  }`}>
                    {profitPct}%
                  </span>
                )}
              </>
            )}
            {isEmpty && <span className="text-slate-700">—</span>}
          </div>
        </td>
      </tr>

      {expanded && hasEntries && (
        <>
          <tr className="bg-slate-900/60">
            <td className="py-1.5 pl-8 sm:pl-10 pr-2 sm:pr-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</td>
            <td className="py-1.5 px-2 sm:px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Category</td>
            <td className="py-1.5 px-2 sm:px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Amount</td>
            <td className="py-1.5 pl-1 sm:pl-3 pr-2 sm:pr-4" />
          </tr>
          {data.entries.filter(e => e.type === 'revenue').map(entry => (
            <EntryRow key={entry.id} entry={entry} onDelete={onDeleteEntry} onEdit={onEditEntry} />
          ))}
          {data.entries.filter(e => e.type === 'expense').map(entry => (
            <EntryRow key={entry.id} entry={entry} onDelete={onDeleteEntry} onEdit={onEditEntry} />
          ))}
        </>
      )}
    </>
  )
}

export default function PnLTable({ monthlyData, onDeleteEntry, onEditEntry }) {
  const totalRevenue  = monthlyData.reduce((s, m) => s + m.revenue, 0)
  const totalExpenses = monthlyData.reduce((s, m) => s + m.expenses, 0)
  const totalProfit   = totalRevenue - totalExpenses
  const hasAnyData    = monthlyData.some(m => m.entries.length > 0)

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="py-3 sm:py-3.5 pl-3 sm:pl-4 pr-2 sm:pr-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Month</th>
              <th className="py-3 sm:py-3.5 px-2 sm:px-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Revenue<span className="hidden sm:inline"> (IDR)</span>
              </th>
              <th className="py-3 sm:py-3.5 px-2 sm:px-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Expenses<span className="hidden sm:inline"> (IDR)</span>
              </th>
              <th className="py-3 sm:py-3.5 pl-2 sm:pl-3 pr-3 sm:pr-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Net P&L</th>
            </tr>
          </thead>
          <tbody>
            {monthlyData.map(data => (
              <MonthRow
                key={data.idx}
                data={data}
                onDeleteEntry={onDeleteEntry}
                onEditEntry={onEditEntry}
              />
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-700 bg-slate-800/50">
              <td className="py-3 sm:py-4 pl-3 sm:pl-4 pr-2 sm:pr-3 text-sm font-bold text-white">Full Year</td>
              <td className="py-3 sm:py-4 px-2 sm:px-3 text-right text-xs sm:text-sm font-bold text-emerald-400">
                {totalRevenue > 0 ? fmtIDR(totalRevenue) : '—'}
              </td>
              <td className="py-3 sm:py-4 px-2 sm:px-3 text-right text-xs sm:text-sm font-bold text-red-400">
                {totalExpenses > 0 ? fmtIDR(totalExpenses) : '—'}
              </td>
              <td className="py-3 sm:py-4 pl-2 sm:pl-3 pr-3 sm:pr-4 text-right text-xs sm:text-sm font-bold">
                {hasAnyData ? <ProfitCell value={totalProfit} /> : <span className="text-slate-700">—</span>}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {!hasAnyData && (
        <div className="py-14 text-center px-4">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-slate-400 font-medium">No entries yet</p>
          <p className="text-slate-600 text-sm mt-1">
            Tap "Add Entry" to record manually, or "Import" to load from Excel
          </p>
        </div>
      )}
    </div>
  )
}
