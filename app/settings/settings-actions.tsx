'use client'

import { useState } from 'react'

export default function SettingsActions({ action }: { action: 'upgrade' | 'portal' }) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    try {
      const res = await fetch(action === 'upgrade' ? '/api/checkout' : '/api/portal', {
        method: 'POST',
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      setLoading(false)
    }
  }

  return (
    <button onClick={handleClick} className="generate-button" disabled={loading} style={{ width: 'auto' }}>
      {loading
        ? 'Loading…'
        : action === 'upgrade'
          ? 'Upgrade to Pro →'
          : 'Manage billing →'}
    </button>
  )
}
