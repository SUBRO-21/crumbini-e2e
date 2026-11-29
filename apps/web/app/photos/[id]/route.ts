import { adminFetch } from '@/lib/api'

/** Passes product photos through, so browsers never need to reach the admin app. */
export async function GET(_request: Request, { params }: RouteContext<'/photos/[id]'>) {
  const { id } = await params
  if (!/^[a-f0-9]{64}$/.test(id)) return new Response('Not found', { status: 404 })
  const response = await adminFetch(`/photos/${id}`)
  if (!response.ok) return new Response('Not found', { status: response.status === 404 ? 404 : 502 })
  return new Response(response.body, {
    headers: {
      'Content-Type': response.headers.get('Content-Type') ?? 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
