'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { logOut } from '@crumbini/db'
import { SESSION_COOKIE } from '@/lib/auth'

export async function signOut(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) await logOut(token)
  jar.delete(SESSION_COOKIE)
  redirect('/login')
}
