import { BarChart3, TableIcon, Plus, TrendingUp, Upload, Download } from 'lucide-react'

export default function Header({
  selectedYear, years, onYearChange,
  activeView, onViewChange,
  onAddEntry, onImport, onExport, hasData,
}) {
  return (
    <div className="mb-6">
      {/* Row 1: Logo + title */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
            <TrendingUp size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-tight">Side Hustle P&L</h1>
            <p className="text-slate-400 text-xs sm:text-sm">Track your income & expenses · IDR</p>
          </div>
        </div>
      </div>

      {/* Row 2: Year + View toggle */}
      <div className="flex items-center gap-2 mb-2">
        {/* Year selector */}
        <div className="relative">
          <select
            value={selectedYear}
            onChange={e => onYearChange(Number(e.target.value))}
            className="appearance-none bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl px-3 py-2 pr-7 h-10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 cursor-pointer transition-all"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
              <path d="M6 8L1 3h10L6 8z" />
            </svg>
          </div>
        </div>

        {/* View toggle */}
        <div className="flex bg-slate-800 border border-slate-700 rounded-xl p-1 gap-1 h-10">
          <button
            onClick={() => onViewChange('table')}
            className={`flex items-center gap-1.5 px-3 rounded-lg text-sm font-medium transition-all ${
              activeView === 'table'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TableIcon size={14} />
            <span>Table</span>
          </button>
          <button
            onClick={() => onViewChange('charts')}
            className={`flex items-center gap-1.5 px-3 rounded-lg text-sm font-medium transition-all ${
              activeView === 'charts'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 size={14} />
            <span>Charts</span>
          </button>
        </div>
      </div>

      {/* Row 3: Import + Export + Add Entry */}
      <div className="flex items-center gap-2">
        {/* Import */}
        <button
          onClick={onImport}
          className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium px-3 h-10 rounded-xl text-sm transition-all active:scale-95"
          title="Import from Excel"
        >
          <Upload size={15} />
          <span className="hidden sm:inline">Import</span>
        </button>

        {/* Export */}
        <button
          onClick={onExport}
          disabled={!hasData}
          className={`flex items-center justify-center gap-1.5 border font-medium px-3 h-10 rounded-xl text-sm transition-all active:scale-95 ${
            hasData
              ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
              : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
          }`}
          title="Export to Excel"
        >
          <Download size={15} />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Add Entry — stretches to fill remaining space on mobile */}
        <button
          onClick={onAddEntry}
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-4 h-10 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
        >
          <Plus size={16} />
          Add Entry
        </button>
      </div>
    </div>
  )
}
