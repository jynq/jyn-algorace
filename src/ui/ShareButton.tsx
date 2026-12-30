import { useEffect, useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { serializeConfig } from '../share/url'
import { useAppStore } from './store'

export function ShareButton({ label }: { label: string }) {
  const { text } = useLanguage()
  const query = useAppStore(serializeConfig)
  const [message, setMessage] = useState<'copied' | 'failed' | null>(null)

  useEffect(() => {
    if (message === null) return
    const timer = setTimeout(() => setMessage(null), 1500)
    return () => clearTimeout(timer)
  }, [message])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${query}`)
      setMessage('copied')
    } catch {
      setMessage('failed')
    }
  }

  return (
    <button type="button" className="share" onClick={copyLink}>
      {message ? text.share[message] : label}
    </button>
  )
}
