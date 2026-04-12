import * as XLSX from 'xlsx'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const MONTH_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  january: 0, february: 1, march: 2, april: 3, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
  '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5,
  '7': 6, '8': 7, '9': 8, '10': 9, '11': 10, '12': 11,
}

// ─── EXPORT ────────────────────────────────────────────────────────────────

export function exportToExcel(entries, selectedYear) {
  const wb = XLSX.utils.book_new()
  const yearEntries = entries.filter(e => e.year === selectedYear)

  // ── Sheet 1: Monthly Summary ──
  const summaryRows = MONTHS.map((month, idx) => {
    const me = yearEntries.filter(e => e.month === idx)
    const revenue  = me.filter(e => e.type === 'revenue').reduce((s, e) => s + e.amount, 0)
    const expenses = me.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
    const profit   = revenue - expenses
    return {
      Month: month,
      'Revenue (IDR)':  revenue,
      'Expenses (IDR)': expenses,
      'Net P&L (IDR)':  profit,
      'Margin %': revenue > 0 ? `${((profit / revenue) * 100).toFixed(1)}%` : '',
    }
  })

  const totRev = summaryRows.reduce((s, r) => s + r['Revenue (IDR)'], 0)
  const totExp = summaryRows.reduce((s, r) => s + r['Expenses (IDR)'], 0)
  summaryRows.push({
    Month: 'TOTAL',
    'Revenue (IDR)':  totRev,
    'Expenses (IDR)': totExp,
    'Net P&L (IDR)':  totRev - totExp,
    'Margin %': totRev > 0 ? `${(((totRev - totExp) / totRev) * 100).toFixed(1)}%` : '',
  })

  const ws1 = XLSX.utils.json_to_sheet(summaryRows)
  ws1['!cols'] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 12 }]
  XLSX.utils.book_append_sheet(wb, ws1, `Summary ${selectedYear}`)

  // ── Sheet 2: All Entries ──
  const entryRows = yearEntries
    .sort((a, b) => a.month - b.month)
    .map(e => ({
      Type:                   e.type,
      Description:            e.description,
      Category:               e.category,
      'Amount (IDR)':         e.amount,
      'Original Currency':    e.currency || 'IDR',
      'Original Amount':      e.originalAmount ?? e.amount,
      'FX Rate (USD→IDR)':    e.fxRate || '',
      Month:                  MONTHS[e.month],
      'Month #':              e.month + 1,
      Year:                   e.year,
      Note:                   e.note || '',
    }))

  const ws2 = XLSX.utils.json_to_sheet(entryRows)
  ws2['!cols'] = [
    { wch: 10 }, { wch: 28 }, { wch: 20 }, { wch: 16 },
    { wch: 16 }, { wch: 14 }, { wch: 16 }, { wch: 8 }, { wch: 8 }, { wch: 6 }, { wch: 24 },
  ]
  XLSX.utils.book_append_sheet(wb, ws2, 'Entries')

  // ── Sheet 3: Import Template ──
  const templateRows = [
    {
      Type: 'revenue',
      Description: 'Freelance project',
      Category: 'Freelance',
      Amount: 5000000,
      Currency: 'IDR',
      'FX Rate (if USD)': '',
      'Month (1-12)': 1,
      Year: selectedYear,
      Note: 'Leave FX Rate blank for IDR entries',
    },
    {
      Type: 'expense',
      Description: 'Canva subscription',
      Category: 'Software & Tools',
      Amount: 15,
      Currency: 'USD',
      'FX Rate (if USD)': 16500,
      'Month (1-12)': 1,
      Year: selectedYear,
      Note: 'USD × FX Rate = IDR stored value',
    },
    {
      Type: 'revenue',
      Description: 'Consulting fee',
      Category: 'Consulting',
      Amount: 1000,
      Currency: 'USD',
      'FX Rate (if USD)': 16500,
      'Month (1-12)': 2,
      Year: selectedYear,
      Note: '',
    },
  ]

  const ws3 = XLSX.utils.json_to_sheet(templateRows)
  ws3['!cols'] = [
    { wch: 10 }, { wch: 24 }, { wch: 20 }, { wch: 10 },
    { wch: 10 }, { wch: 16 }, { wch: 12 }, { wch: 6 }, { wch: 36 },
  ]
  XLSX.utils.book_append_sheet(wb, ws3, 'Import Template')

  XLSX.writeFile(wb, `side-hustle-pnl-${selectedYear}.xlsx`)
}

// ─── IMPORT ────────────────────────────────────────────────────────────────

export function importFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const wb = XLSX.read(data, { type: 'array' })

        // Prefer "Entries" sheet; skip Summary/Template sheets
        const sheetName =
          wb.SheetNames.find(n => n.toLowerCase() === 'entries') ||
          wb.SheetNames.find(n => !n.toLowerCase().includes('summary') && !n.toLowerCase().includes('template')) ||
          wb.SheetNames[0]

        const ws = wb.Sheets[sheetName]
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' })

        const entries = []
        const errors  = []

        rows.forEach((row, i) => {
          const rowNum = i + 2 // 1-indexed + header row

          // Flexible column reading (case-insensitive)
          const get = (...keys) => {
            for (const k of keys) {
              const found = Object.keys(row).find(rk => rk.toLowerCase().replace(/\s+/g,'') === k.toLowerCase().replace(/\s+/g,''))
              if (found && row[found] !== '') return String(row[found]).trim()
            }
            return ''
          }

          const type        = get('type').toLowerCase()
          const description = get('description')
          const category    = get('category') || 'Other'
          const amountRaw   = get('amount', 'originalamount')
          const currency    = (get('currency', 'originalcurrency') || 'IDR').toUpperCase()
          const fxRateRaw   = get('fxrate(ifusd)', 'fxrate(usd→idr)', 'fxrate')
          const monthRaw    = get('month(1-12)', 'month#', 'month').toLowerCase()
          const yearRaw     = get('year')
          const note        = get('note')

          // ── Validate ──
          if (!['revenue', 'expense'].includes(type)) {
            errors.push(`Row ${rowNum}: Type must be "revenue" or "expense" (got "${type}")`)
            return
          }
          if (!description) {
            errors.push(`Row ${rowNum}: Description is required`)
            return
          }

          const amount = parseFloat(amountRaw)
          if (isNaN(amount) || amount <= 0) {
            errors.push(`Row ${rowNum}: Amount must be a positive number (got "${amountRaw}")`)
            return
          }

          const monthIdx = MONTH_MAP[monthRaw]
          if (monthIdx === undefined) {
            errors.push(`Row ${rowNum}: Invalid month "${monthRaw}" — use 1-12 or Jan/Feb/...`)
            return
          }

          const year = parseInt(yearRaw) || new Date().getFullYear()

          let amountIDR = amount
          let fxRate

          if (currency === 'USD') {
            fxRate = parseFloat(fxRateRaw)
            if (isNaN(fxRate) || fxRate <= 0) {
              errors.push(`Row ${rowNum}: USD entries require a valid FX Rate (got "${fxRateRaw}")`)
              return
            }
            amountIDR = amount * fxRate
          }

          entries.push({
            id: crypto.randomUUID(),
            type,
            description,
            category,
            amount: amountIDR,
            currency,
            originalAmount: amount,
            fxRate: currency === 'USD' ? fxRate : undefined,
            month: monthIdx,
            year,
            note,
          })
        })

        resolve({ entries, errors, sheetName })
      } catch (err) {
        reject(err)
      }
    }

    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}
