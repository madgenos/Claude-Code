// Format full IDR amount: Rp 16.500.000
export function fmtIDR(n) {
  const abs = Math.abs(n)
  const formatted = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(abs)
  return `Rp ${formatted}`
}

// Short format for chart axes
export function fmtIDRShort(n) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1)}M`
  if (abs >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1)}jt`
  if (abs >= 1_000) return `Rp ${(n / 1_000).toFixed(0)}rb`
  return `Rp ${n.toFixed(0)}`
}

// Format with sign
export function fmtIDRSigned(n) {
  const sign = n >= 0 ? '+' : '-'
  return `${sign}${fmtIDR(n)}`
}
