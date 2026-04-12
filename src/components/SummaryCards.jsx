import { TrendingUp, TrendingDown, DollarSign, Star, Calendar } from 'lucide-react'
import { fmtIDR } from '../utils/currency'

function Card({ icon: Icon, iconBg, label, value, valueColor, sub }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-5 hover:border-slate-700 transition-all">
      <div className="flex items-start justify-between mb-2 sm:mb-4">
        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
          <Icon size={16} />
        </div>
      </div>
      <div className={`text-base sm:text-xl font-bold ${valueColor} mb-0.5 truncate`}>{value}</div>
      <div className="text-slate-400 text-xs sm:text-sm">{label}</div>
      {sub && <div className="text-slate-500 text-xs mt-0.5">{sub}</div>}
    </div>
  )
}

export default function SummaryCards({
  totalRevenue, totalExpenses, totalProfit,
  activeMonths, bestMonth, selectedYear,
}) {
  const profitColor = totalProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
  const margin = totalRevenue > 0
    ? ((totalProfit / totalRevenue) * 100).toFixed(1)
    : 0

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <Card
        icon={TrendingUp}
        iconBg="bg-emerald-500/10 text-emerald-400"
        label="Total Revenue"
        value={fmtIDR(totalRevenue)}
        valueColor="text-emerald-400"
        sub={String(selectedYear)}
      />
      <Card
        icon={TrendingDown}
        iconBg="bg-red-500/10 text-red-400"
        label="Total Expenses"
        value={fmtIDR(totalExpenses)}
        valueColor="text-red-400"
        sub={String(selectedYear)}
      />
      <Card
        icon={DollarSign}
        iconBg={totalProfit >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}
        label="Net Profit"
        value={fmtIDR(totalProfit)}
        valueColor={profitColor}
        sub={totalRevenue > 0 ? `${margin}% margin` : 'No revenue yet'}
      />
      <Card
        icon={bestMonth ? Star : Calendar}
        iconBg="bg-violet-500/10 text-violet-400"
        label={bestMonth ? 'Best Month' : 'Active Months'}
        value={bestMonth ? bestMonth.month : activeMonths}
        valueColor="text-violet-400"
        sub={
          bestMonth && (bestMonth.revenue > 0 || bestMonth.expenses > 0)
            ? fmtIDR(bestMonth.profit) + ' profit'
            : activeMonths + ' months tracked'
        }
      />
    </div>
  )
}
