'use client'

import { useEffect } from 'react'
import { rememberOrder } from '@/lib/order-history'

/** Adds this order to "Recent orders on this device". */
export function RememberOrder({ token }: { token: string }) {
  useEffect(() => rememberOrder(token), [token])
  return null
}
