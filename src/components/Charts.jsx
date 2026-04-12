import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell,
  PieChart, Pie,
} from 'recharts'
import { fmtIDRShort, fmtIDR } from '../utils/currency'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl">
      <p className="text-slate-300 font-semibold text-sm mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 text-sm">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-medium">{fmtIDR(p.value)}</span>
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
        {val >= 0 ? '+' : ''}{fmtIDR(val)}
      </p>
    </div>
  )
}

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl">
      <p className="text-white font-semibold text-sm">{payload[0].name}</p>
      <p className="text-slate-300 text-sm">{fmtIDR(payload[0].value)}</p>
      <p className="text-slate-500 text-xs">{payload[0].payload.pct}% of total</p>
    </div>
  )
}

const PIE_COLORS = [
  '#4ade80','#60a5fa','#f472b6','#fbbf24','#a78bfa',
  '#34d399','#fb923c','#38bdf8','#e879f9','#94a3b8',
]

export default function Charts({ monthlyData, selectedYear }) {
  const chartData = monthlyData.map(m => ({
    month: m.month,
    Revenue: m.revenue,
    Expenses: m.expenses,
    'Net P&L': m.profit,
  }))

  let cumulative = 0
  const cumulativeData = monthlyData.map(m => {
    cumulative += m.profit
    return { month: m.month, Cumulative: cumulative }
  })

  const expByCat = {}
  monthlyData.forEach(m =>
    m.entries.filter(e => e.type === 'expense').forEach(e => {
      expByCat[e.category] = (expByCat[e.category] || 0) + e.amount
    })
  )
  const totExp = Object.values(expByCat).reduce((s, v) => s + v, 0)
  const expPie = Object.entries(expByCat)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, pct: totExp > 0 ? ((value / totExp) * 100).toFixed(0) : 0 }))

  const revByCat = {}
  monthlyData.forEach(m =>
    m.entries.filter(e => e.type === 'revenue').forEach(e => {
      revByCat[e.category] = (revByCat[e.category] || 0) + e.amount
    })
  )
  const totRev = Object.values(revByCat).reduce((s, v) => s + v, 0)
  const revPie = Object.entries(revByCat)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, pct: totRev > 0 ? ((value / totRev) * 100).toFixed(0) : 0 }))

  const hasData = monthlyData.some(m => m.revenue > 0 || m.expenses > 0)

  if (!hasData) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl py-20 text-center">
        <div className="text-4xl mb-3">📈</div>
        <p className="text-slate-400 font-medium">No data to chart yet</p>
        <p className="text-slate-600 text-sm mt-1">Add some entries to see charts</p>
      </div>
    )
  }

  const axisProps = {
    tick: { fill: '#94a3b8', fontSize: 10 },
    axisLine: { stroke: '#1e293b' },
    tickLine: false,
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Revenue vs Expenses */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
        <h3 className="text-white font-semibold mb-0.5">Revenue vs Expenses</h3>
        <p className="text-slate-500 text-xs sm:text-sm mb-4 sm:mb-5">Monthly comparison for {selectedYear} (IDR)</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="month" {...axisProps} />
            <YAxis tickFormatter={fmtIDRShort} {...axisProps} axisLine={false} width={58} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '11px', paddingTop: '10px' }} />
            <Bar dataKey="Revenue"  fill="#4ade80" radius={[4,4,0,0]} maxBarSize={36} />
            <Bar dataKey="Expenses" fill="#f87171" radius={[4,4,0,0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Net P&L + Cumulative */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h3 className="text-white font-semibold mb-0.5">Monthly Net P&L</h3>
          <p className="text-slate-500 text-xs sm:text-sm mb-4 sm:mb-5">Profit or loss per month (IDR)</p>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={chartData} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis tickFormatter={fmtIDRShort} {...axisProps} axisLine={false} width={58} />
              <Tooltip content={<ProfitTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <ReferenceLine y={0} stroke="#334155" strokeWidth={1.5} />
              <Bar dataKey="Net P&L" radius={[4,4,0,0]} maxBarSize={32}>
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry['Net P&L'] >= 0 ? '#4ade80' : '#f87171'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h3 className="text-white font-semibold mb-0.5">Cumulative P&L</h3>
          <p className="text-slate-500 text-xs sm:text-sm mb-4 sm:mb-5">Running total over {selectedYear} (IDR)</p>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={cumulativeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis tickFormatter={fmtIDRShort} {...axisProps} axisLine={false} width={58} />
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

      {/* Category pies */}
      {(revPie.length > 0 || expPie.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {[
            { data: revPie, title: 'Revenue by Category', sub: 'Where your money comes from' },
            { data: expPie, title: 'Expenses by Category', sub: 'Where your money goes' },
          ].map(({ data, title, sub }) => data.length > 0 && (
            <div key={title} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
              <h3 className="text-white font-semibold mb-0.5">{title}</h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-4">{sub}</p>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  <PieChart width={120} height={120}>
                    <Pie data={data} cx={55} cy={55} innerRadius={32} outerRadius={55} dataKey="value" strokeWidth={0}>
                      {data.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  {data.map((item, idx) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                      <span className="text-slate-400 text-xs truncate flex-1">{item.name}</span>
                      <span className="text-slate-300 text-xs font-medium flex-shrink-0">{item.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
