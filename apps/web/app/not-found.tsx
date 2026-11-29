import type { Metadata } from 'next'
import Link from 'next/link'
import { EmptyState } from '@crumbini/ui'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="container page-narrow not-found">
      <EmptyState
        art="laugh" heading="h1" title="Crumbs! This page got eaten."
        text="Ms. Crumbini swears it wasn't her. Let's get you back to the good stuff."
      >
        <div className="actions">
          <Link href="/" className="btn btn-primary">Go home</Link>
          <Link href="/menu" className="btn">See the menu</Link>
        </div>
      </EmptyState>
    </div>
  )
}
