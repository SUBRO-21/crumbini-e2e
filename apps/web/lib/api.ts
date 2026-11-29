// The storefront's only link to the data: the admin app, called from this server.
// The key stays here and is never sent to a browser.
import 'server-only'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message)
  }
}

export async function adminFetch(
  path: string,
  { body, clientAddress }: { body?: unknown; clientAddress?: string } = {},
): Promise<Response> {
  const base = process.env.ADMIN_API_URL?.replace(/\/$/, '') || 'http://localhost:3001'
  const key = process.env.STOREFRONT_API_KEY?.trim()
  if (!key) throw new ApiError(503, 'STOREFRONT_API_KEY is not set.')
  return fetch(`${base}/api/store${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(clientAddress ? { 'x-client-ip': clientAddress } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
}

export async function adminJson<T>(path: string, options?: Parameters<typeof adminFetch>[1]): Promise<T> {
  const response = await adminFetch(path, options)
  const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> }
  if (!response.ok) {
    throw new ApiError(response.status, data.error ?? 'Something went wrong.', data.fields)
  }
  return data as T
}
