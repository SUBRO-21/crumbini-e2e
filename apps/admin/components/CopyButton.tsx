'use client'

import { useState } from 'react'

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [result, setResult] = useState('')
  return (
    <button
      type="button"
      className="copy-btn"
      // The spoken name always starts with the words on the button.
      aria-label={result ? `${result}: ${label}` : `Copy ${label}`}
      onClick={() => {
        navigator.clipboard.writeText(value).then(
          () => setResult('Copied'),
          () => setResult('Copy failed'),
        )
        window.setTimeout(() => setResult(''), 2000)
      }}
    >
      <span aria-live="polite">{result || 'Copy'}</span>
    </button>
  )
}
