import { getPhoto } from '@crumbini/db'

/** Product photos are public pictures; the id is a hash of the image itself. */
export async function GET(_request: Request, { params }: RouteContext<'/photos/[id]'>) {
  const photo = await getPhoto((await params).id)
  if (!photo) return new Response('Not found', { status: 404 })
  return new Response(photo.data, {
    headers: { 'Content-Type': photo.contentType, 'Cache-Control': 'public, max-age=31536000, immutable' },
  })
}
