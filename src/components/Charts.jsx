import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell,
  PieChart, Pie,
} from 'recharts'

function fmt(n) {
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}k`
  return `$${Math.abs(n).toFixed(0)}`
}

function fmtFull(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl">
      <p className="text-slate-300 font-semibold text-sm mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 text-sm">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-medium">{fmtFull(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

const ProfitTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl">
      <p className="text-slate-300 font-semibold text-sm mb-1">{label}</p>
      <p className={`text-sm font-bold ${val >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {val >= 0 ? '+' : ''}{fmtFull(val)}
      </p>
    </div>
  )
}

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl">
      <p className="text-white font-semibold text-sm">{payload[0].name}</p>
      <p className="text-slate-300 text-sm">{fmtFull(payload[0].value)}</p>
      <p className="text-slate-500 text-xs">{payload[0].payload.pct}% of total</p>
    </div>
  )
}

const EXPENSE_COLORS = [
  '#f87171','#fb923c','#fbbf24','#a78bfa','#60a5fa',
  '#34d399','#f472b6','#94a3b8','#e879f9','#38bdf8',
]

export default function Charts({ monthlyData, selectedYear }) {
  // Only show months with data + surrounding months for context
  const activeData = monthlyData.filter(m => m.revenue > 0 || m.expenses > 0)
  const chartData = monthlyData.map(m => ({
    month: m.month,
    Revenue: m.revenue,
    Expenses: m.expenses,
    'Net P&L': m.profit,
  }))

  // Cumulative profit
  let cumulative = 0
  const cumulativeData = monthlyData.map(m => {
    cumulative += m.profit
    return { month: m.month, Cumulative: cumulative }
  })

  // Category breakdown for expenses
  const expenseByCategory = {}
  monthlyData.forEach(m => {
    m.entries.filter(e => e.type === 'expense').forEach(e => {
      expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount
    })
  })
  const totalExp = Object.values(expenseByCategory).reduce((s, v) => s + v, 0)
  const expensePieData = Object.entries(expenseByCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({
      name,
      value,
      pct: totalExp > 0 ? ((value / totalExp) * 100).toFixed(0) : 0,
    }))

  // Revenue by category
  const revenueByCategory = {}
  monthlyData.forEach(m => {
    m.entries.filter(e => e.type === 'revenue').forEach(e => {
      revenueByCategory[e.category] = (revenueByCategory[e.category] || 0) + e.amount
    })
  })
  const totalRev = Object.values(revenueByCategory).reduce((s, v) => s + v, 0)
  const revenuePieData = Object.entries(revenueByCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({
      name,
      value,
      pct: totalRev > 0 ? ((value / totalRev) * 100).toFixed(0) : 0,
    }))

  const hasData = activeData.length > 0

  if (!hasData) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl py-20 text-center">
        <div className="text-4xl mb-3">📈</div>
        <p className="text-slate-400 font-medium">No data to chart yet</p>
        <p className="text-slate-600 text-sm mt-1">Add some entries to see charts</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Revenue vs Expenses Bar Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-1">Revenue vs Expenses</h3>
        <p className="text-slate-500 text-sm mb-5">Monthly comparison for {selectedYear}</p>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: '#1e293b' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={fmt}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend
              wrapperStyle={{ color: '#94a3b8', fontSize: '12px', paddingTop: '12px' }}
            />
            <Bar dataKey="Revenue" fill="#4ade80" radius={[4, 4, 0, 0]} maxBarSize={40} />
            <Bar dataKey="Expenses" fill="#f87171" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Net P&L Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-1">Monthly Net P&L</h3>
          <p className="text-slate-500 text-sm mb-5">Profit or loss per month</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: '#1e293b' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={fmt}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip content={<ProfitTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <ReferenceLine y={0} stroke="#334155" strokeWidth={1.5} />
              <Bar dataKey="Net P&L" radius={[4, 4, 0, 0]} maxBarSize={36}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry['Net P&L'] >= 0 ? '#4ade80' : '#f87171'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Cumulative profit line */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-1">Cumulative P&L</h3>
          <p className="text-slate-500 text-sm mb-5">Running total over {selectedYear}</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={cumulativeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: '#1e293b' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={fmt}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip content={<ProfitTooltip />} cursor={{ stroke: '#334155', strokeWidth: 1.5 }} />
              <ReferenceLine y={0} stroke="#334155" strokeWidth={1.5} />
              <Line
                type="monotone"
                dataKey="Cumulative"
                stroke="#a78bfa"
                strokeWidth={2.5}
                dot={{ fill: '#a78bfa', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#a78bfa' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category breakdowns */}
      {(revenuePieData.length > 0 || expensePieData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {revenuePieData.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-1">Revenue by Category</h3>
              <p className="text-slate-500 text-sm mb-4">Where your money comes from</p>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  <PieChart width={140} height={140}>
                    <Pie
                      data={revenuePieData}
                      cx={65}
                      cy={65}
                      innerRadius={40}
                      outerRadius={65}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {revenuePieData.map((_, idx) => (
                        <Cell key={idx} fill={EXPENSE_COLORS[idx % EXPENSE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  {revenuePieData.map((item, idx) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                        style={{ background: EXPENSE_COLORS[idx % EXPENSE_COLORS.length] }}
                      />
                      <span className="text-slate-400 text-xs truncate flex-1">{item.name}</span>
                      <span className="text-slate-300 text-xs font-medium flex-shrink-0">{item.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {expensePieData.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-1">Expenses by Category</h3>
              <p className="text-slate-500 text-sm mb-4">Where your money goes</p>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  <PieChart width={140} height={140}>
                    <Pie
                      data={expensePieData}
                      cx={65}
                      cy={65}
                      innerRadius={40}
                      outerRadius={65}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {expensePieData.map((_, idx) => (
                        <Cell key={idx} fill={EXPENSE_COLORS[idx % EXPENSE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  {expensePieData.map((item, idx) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                        style={{ background: EXPENSE_COLORS[idx % EXPENSE_COLORS.length] }}
                      />
                      <span className="text-slate-400 text-xs truncate flex-1">{item.name}</span>
                      <span className="text-slate-300 text-xs font-medium flex-shrink-0">{item.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
