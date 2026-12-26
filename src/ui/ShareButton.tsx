import { useEffect, useState } from 'react'
import { serializeConfig } from '../share/url'
import { useAppStore } from './store'

export function ShareButton({ label }: { label: string }) {
  const query = useAppStore(serializeConfig)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (message === null) return
    const timer = setTimeout(() => setMessage(null), 1500)
    return () => clearTimeout(timer)
  }, [message])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${query}`)
      setMessage('Skopiowano!')
    } catch {
      setMessage('Nie udało się skopiować')
    }
  }

  return (
    <button type="button" className="share" onClick={copyLink}>
      {message ?? label}
    </button>
  )
}
