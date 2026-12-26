const integer = new Intl.NumberFormat('pl-PL')

export const formatInt = (value: number): string => integer.format(value)

export function formatCompute(ms: number | null): string {
  if (ms === null) return '…'
  if (ms < 0.01) return '< 0,01 ms'
  if (ms < 10) return `${ms.toLocaleString('pl-PL', { maximumFractionDigits: 2 })} ms`
  return `${ms.toLocaleString('pl-PL', { maximumFractionDigits: 0 })} ms`
}

export function formatClock(ms: number): string {
  const total = ms / 1000
  const minutes = Math.floor(total / 60)
  const seconds = (total - minutes * 60).toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return minutes > 0 ? `${minutes}:${seconds.padStart(4, '0')}` : `${seconds} s`
}
