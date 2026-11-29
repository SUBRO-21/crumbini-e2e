import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { getSessionAdmin, type SignedInAdmin } from '@crumbini/db'

export const SESSION_COOKIE = 'crumbini_admin'

export const currentAdmin = cache(async (): Promise<SignedInAdmin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return token ? getSessionAdmin(token) : null
})

/** Call at the start of every admin page and every admin action. */
export async function requireAdmin(): Promise<SignedInAdmin> {
  const admin = await currentAdmin()
  if (!admin) redirect('/login')
  return admin
}
