import { getPhoto } from '@crumbini/db'
import { failure, storeRoute } from '@/lib/store-api'

export function GET(request: Request, { params }: RouteContext<'/api/store/photos/[id]'>) {
  return storeRoute(request, async () => {
    const photo = await getPhoto((await params).id)
    if (!photo) return failure(404, 'No such photo.')
    return new Response(photo.data, { headers: { 'Content-Type': photo.contentType } })
  })
}
