import { useState } from 'react'
import { serializeConfig } from '../share/url'
import { useAppStore } from './store'

export function ShareButton({ label }: { label: string }) {
  const query = useAppStore(serializeConfig)
  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${query}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button type="button" className="share" onClick={copyLink}>
      {copied ? 'Skopiowano!' : label}
    </button>
  )
}
