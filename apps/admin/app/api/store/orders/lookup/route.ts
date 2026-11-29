import { normaliseOrderId } from '@crumbini/core'
import { findOrderToken } from '@crumbini/db'
import { body, storeRoute, tooMany } from '@/lib/store-api'

export function POST(request: Request) {
  return storeRoute(request, async () => {
    const { number, phone } = await body(request)
    // Limited per visitor and per order number, so numbers cannot be guessed against.
    const limited =
      (await tooMany(request, 'lookup', 20, 15)) ??
      (await tooMany(request, 'lookup-order', 10, 15, normaliseOrderId(String(number))))
    return limited ?? Response.json({ token: await findOrderToken(number, phone) })
  })
}
