import { useState, useEffect, useRef, useCallback } from 'react'
import Header from './components/Header'
import SummaryCards from './components/SummaryCards'
import EntryPanel from './components/EntryPanel'
import PnLTable from './components/PnLTable'
import Charts from './components/Charts'
import Toast from './components/Toast'
import { exportToExcel, importFromExcel } from './utils/excel'

export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const CURRENT_YEAR = new Date().getFullYear()

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('sidehustle-pnl')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export default function App() {
  const [entries, setEntries]       = useState(loadFromStorage)
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR)
  const [activeView, setActiveView] = useState('table')
  const [showPanel, setShowPanel]   = useState(false)
  const [editEntry, setEditEntry]   = useState(null)
  const [toast, setToast]           = useState(null)
  const fileInputRef                = useRef(null)

  useEffect(() => {
    localStorage.setItem('sidehustle-pnl', JSON.stringify(entries))
  }, [entries])

  const showToast = (type, title, message) => setToast({ type, title, message })
  const dismissToast = useCallback(() => setToast(null), [])

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const addEntry = (entry) => {
    setEntries(prev => [...prev, { ...entry, id: crypto.randomUUID() }])
    setShowPanel(false)
    showToast('success', 'Entry added')
  }

  const updateEntry = (updated) => {
    setEntries(prev => prev.map(e => e.id === updated.id ? updated : e))
    setEditEntry(null)
    setShowPanel(false)
    showToast('success', 'Entry updated')
  }

  const deleteEntry = (id) => {
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  const openEdit = (entry) => {
    setEditEntry(entry)
    setShowPanel(true)
  }

  const closePanel = () => {
    setShowPanel(false)
    setEditEntry(null)
  }

  // ── IMPORT ────────────────────────────────────────────────────────────────
  const handleImportClick = () => fileInputRef.current?.click()

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = '' // reset so same file can be re-imported

    try {
      const { entries: imported, errors } = await importFromExcel(file)

      if (imported.length > 0) {
        setEntries(prev => [...prev, ...imported])
        const errMsg = errors.length > 0
          ? `\n⚠ ${errors.length} row(s) skipped:\n${errors.slice(0, 3).join('\n')}${errors.length > 3 ? `\n...and ${errors.length - 3} more` : ''}`
          : ''
        showToast('success', `${imported.length} entries imported`, errMsg || undefined)
      } else if (errors.length > 0) {
        showToast('error', 'Import failed', errors.slice(0, 5).join('\n'))
      } else {
        showToast('error', 'No data found', 'The file appears to be empty.')
      }
    } catch (err) {
      showToast('error', 'Could not read file', err.message)
    }
  }

  // ── EXPORT ────────────────────────────────────────────────────────────────
  const handleExport = () => {
    try {
      exportToExcel(entries, selectedYear)
      showToast('success', 'Exported!', `side-hustle-pnl-${selectedYear}.xlsx downloaded`)
    } catch (err) {
      showToast('error', 'Export failed', err.message)
    }
  }

  // ── DATA ──────────────────────────────────────────────────────────────────
  const yearEntries = entries.filter(e => e.year === selectedYear)

  const monthlyData = MONTHS.map((month, idx) => {
    const monthEntries = yearEntries.filter(e => e.month === idx)
    const revenue  = monthEntries.filter(e => e.type === 'revenue').reduce((s, e) => s + e.amount, 0)
    const expenses = monthEntries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
    return { month, idx, revenue, expenses, profit: revenue - expenses, entries: monthEntries }
  })

  const totalRevenue  = yearEntries.filter(e => e.type === 'revenue').reduce((s, e) => s + e.amount, 0)
  const totalExpenses = yearEntries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
  const totalProfit   = totalRevenue - totalExpenses
  const activeMonths  = monthlyData.filter(m => m.revenue > 0 || m.expenses > 0).length
  const bestMonth     = activeMonths > 0
    ? [...monthlyData].sort((a, b) => b.profit - a.profit)[0]
    : null

  const years = [...new Set([CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR + 1, ...entries.map(e => e.year)])].sort()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Background gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Header
          selectedYear={selectedYear}
          years={years}
          onYearChange={setSelectedYear}
          activeView={activeView}
          onViewChange={setActiveView}
          onAddEntry={() => { setEditEntry(null); setShowPanel(true) }}
          onImport={handleImportClick}
          onExport={handleExport}
          hasData={entries.length > 0}
        />

        <SummaryCards
          totalRevenue={totalRevenue}
          totalExpenses={totalExpenses}
          totalProfit={totalProfit}
          activeMonths={activeMonths}
          bestMonth={bestMonth}
          selectedYear={selectedYear}
        />

        <div className="mt-6">
          {activeView === 'table' ? (
            <PnLTable
              monthlyData={monthlyData}
              onDeleteEntry={deleteEntry}
              onEditEntry={openEdit}
            />
          ) : (
            <Charts monthlyData={monthlyData} selectedYear={selectedYear} />
          )}
        </div>
      </div>

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Slide-over panel */}
      {showPanel && (
        <>
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={closePanel}
          />
          <EntryPanel
            editEntry={editEntry}
            onAdd={addEntry}
            onUpdate={updateEntry}
            onClose={closePanel}
            currentYear={selectedYear}
          />
        </>
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}
