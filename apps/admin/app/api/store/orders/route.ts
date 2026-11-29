import { placeOrder } from '@crumbini/db'
import { body, storeRoute, tooMany } from '@/lib/store-api'

export function POST(request: Request) {
  return storeRoute(request, async () =>
    (await tooMany(request, 'order', 20, 10)) ?? Response.json(await placeOrder(await body(request))))
}
