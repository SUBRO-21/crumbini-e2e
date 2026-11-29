import type { Metadata } from 'next'
import { CartView } from '@/components/CartView'

export const metadata: Metadata = { title: 'Your bag', description: 'The treats waiting in your Ms. Crumbini bag.' }

export default function CartPage() {
  return (
    <div className="container page-narrow">
      <p className="eyebrow">Almost yours</p>
      <h1 className="page-title">Your bag</h1>
      <CartView />
    </div>
  )
}
