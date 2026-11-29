import { getOrdersByTokens } from '@crumbini/db'
import { body, storeRoute } from '@/lib/store-api'

export function POST(request: Request) {
  return storeRoute(request, async () =>
    Response.json({ orders: await getOrdersByTokens((await body(request)).tokens) }))
}
