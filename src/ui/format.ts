import { useMemo } from 'react'
import { useLanguage } from '../hooks/useLanguage'

export function createFormat(locale: string) {
  const integer = new Intl.NumberFormat(locale)
  const decimal = (value: number, maximumFractionDigits: number, minimumFractionDigits = 0) =>
    value.toLocaleString(locale, { minimumFractionDigits, maximumFractionDigits })

  return {
    decimal,
    formatInt: (value: number): string => integer.format(value),
    formatCompute(ms: number | null): string {
      if (ms === null) return '…'
      if (ms < 0.01) return `< ${decimal(0.01, 2)} ms`
      return `${decimal(ms, ms < 10 ? 2 : 0)} ms`
    },
    formatClock(ms: number): string {
      const total = ms / 1000
      const minutes = Math.floor(total / 60)
      const seconds = decimal(total - minutes * 60, 1, 1)
      return minutes > 0 ? `${minutes}:${seconds.padStart(4, '0')}` : `${seconds} s`
    },
  }
}

export function useFormat() {
  const { text } = useLanguage()
  return useMemo(() => createFormat(text.locale), [text.locale])
}
