'use client'

import { useEffect } from 'react'
import { EmptyState } from '@crumbini/ui'

export function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container page-narrow" role="alert">
      <EmptyState art="grumpy" heading="h1" title="Something went wrong" text="This page didn't load. Please try again.">
        <button type="button" className="btn btn-primary" onClick={() => retry()}>Try again</button>
      </EmptyState>
    </div>
  )
}
