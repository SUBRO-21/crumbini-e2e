'use client'

import { useRouter } from 'next/navigation'
import { EmptyState } from '@crumbini/ui'

export function MenuUnavailable() {
  const router = useRouter()
  return (
    <EmptyState
      art="grumpy" heading="h2" title="Something went wrong"
      text="We couldn’t load the menu. Your bag is saved."
    >
      <button type="button" className="btn btn-primary" onClick={() => router.refresh()}>Try again</button>
    </EmptyState>
  )
}
