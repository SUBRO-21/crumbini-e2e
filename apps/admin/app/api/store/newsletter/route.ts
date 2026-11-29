import { addSubscriber } from '@crumbini/db'
import { body, storeRoute, tooMany } from '@/lib/store-api'

export function POST(request: Request) {
  return storeRoute(request, async () => {
    const limited = await tooMany(request, 'newsletter', 20, 60)
    if (limited) return limited
    await addSubscriber(await body(request))
    return Response.json({ saved: true })
  })
}
