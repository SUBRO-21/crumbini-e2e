'use server'

import { revalidatePath } from 'next/cache'
import type { Courier } from '@crumbini/core'
import { advanceOrder, cancelOrder, setCourier, setTracking } from '@crumbini/db'
import { requireAdmin } from '@/lib/auth'
import { attempt, text } from '@/lib/form'
import type { FormState } from '@/lib/form-state'

// Every action checks the sign-in itself: anyone can send a request to an action.
async function run(work: (by: string) => Promise<void>, done: string): Promise<FormState> {
  const admin = await requireAdmin()
  const state = await attempt(() => work(admin.email), done)
  revalidatePath('/', 'layout')
  return state
}

export async function moveOn(number: string, from: string): Promise<FormState> {
  return run((by) => advanceOrder(number, from, by), 'Status updated.')
}

export async function cancel(number: string, from: string): Promise<FormState> {
  return run((by) => cancelOrder(number, from, by), 'Order cancelled.')
}

export async function chooseCourier(number: string, _previous: FormState, data: FormData): Promise<FormState> {
  return run(
    (by) => setCourier(number, text(data, 'courier') as Courier, by, {
      acknowledged: data.get('acknowledged') === 'on',
    }),
    'Delivery option saved.',
  )
}

export async function saveTracking(number: string, _previous: FormState, data: FormData): Promise<FormState> {
  return run((by) => setTracking(number, text(data, 'tracking'), by), 'Tracking saved.')
}
