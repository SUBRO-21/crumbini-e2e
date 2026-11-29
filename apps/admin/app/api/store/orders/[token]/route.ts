import { getOrderByToken } from '@crumbini/db'
import { failure, storeRoute } from '@/lib/store-api'

export function GET(request: Request, { params }: RouteContext<'/api/store/orders/[token]'>) {
  return storeRoute(request, async () => {
    const order = await getOrderByToken((await params).token)
    return order ? Response.json({ order }) : failure(404, 'No such order.')
  })
}
