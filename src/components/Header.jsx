import { BarChart3, TableIcon, Plus, TrendingUp, Upload, Download } from 'lucide-react'

export default function Header({
  selectedYear, years, onYearChange,
  activeView, onViewChange,
  onAddEntry, onImport, onExport, hasData,
}) {
  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Logo + title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <TrendingUp size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Side Hustle P&L</h1>
            <p className="text-slate-400 text-sm">Track your income & expenses · IDR</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Year selector */}
          <div className="relative">
            <select
              value={selectedYear}
              onChange={e => onYearChange(Number(e.target.value))}
              className="appearance-none bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl px-4 py-2.5 pr-8 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 cursor-pointer transition-all"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M6 8L1 3h10L6 8z" />
              </svg>
            </div>
          </div>

          {/* View toggle */}
          <div className="flex bg-slate-800 border border-slate-700 rounded-xl p-1 gap-1">
            <button
              onClick={() => onViewChange('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeView === 'table'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TableIcon size={14} />
              Table
            </button>
            <button
              onClick={() => onViewChange('charts')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeView === 'charts'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 size={14} />
              Charts
            </button>
          </div>

          {/* Import */}
          <button
            onClick={onImport}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium px-3.5 py-2.5 rounded-xl text-sm transition-all active:scale-95"
            title="Import from Excel (.xlsx)"
          >
            <Upload size={15} />
            Import
          </button>

          {/* Export */}
          <button
            onClick={onExport}
            disabled={!hasData}
            className={`flex items-center gap-2 border font-medium px-3.5 py-2.5 rounded-xl text-sm transition-all active:scale-95 ${
              hasData
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
            }`}
            title="Export to Excel (.xlsx)"
          >
            <Download size={15} />
            Export
          </button>

          {/* Add entry */}
          <button
            onClick={onAddEntry}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
          >
            <Plus size={16} />
            Add Entry
          </button>
        </div>
      </div>
    </div>
  )
}
