'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** Keeps the order board current while it is on screen. */
export function AutoRefresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter()
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh()
    }, seconds * 1000)
    return () => window.clearInterval(timer)
  }, [router, seconds])
  return null
}
