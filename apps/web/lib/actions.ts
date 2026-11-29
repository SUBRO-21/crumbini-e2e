'use server'

// Everything the browser can ask the shop to save or look up. The admin app
// checks every value again; nothing here is trusted just because it arrived.
import { headers } from 'next/headers'
import type { Order, OrderRequest, PartyEnquiryInput } from '@crumbini/core'
import { ApiError, adminJson } from '@/lib/api'

async function send<T>(path: string, body: unknown): Promise<T> {
  const forwarded = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim()
  return adminJson<T>(path, { body, clientAddress: forwarded || 'local' })
}

/** Messages the admin app wrote for customers; anything else stays private. */
function publicMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && (error.status === 422 || error.status === 429)) return error.message
  console.error(error)
  return fallback
}

const UNREACHABLE = 'We could not reach the kitchen.'

export type PlaceOrderResult =
  | { ok: true; token: string }
  | { ok: false; message: string; refresh: boolean }

export async function placeOrder(request: OrderRequest): Promise<PlaceOrderResult> {
  try {
    const result = await send<
      { ok: true; token: string } | { ok: false; problem: { code: string; message: string; fields?: Record<string, string> } }
    >('/orders', request)
    if (result.ok) return { ok: true, token: result.token }
    const { code, message, fields } = result.problem
    return {
      ok: false,
      message: Object.values(fields ?? {})[0] ?? message,
      // The menu moved on, so the page needs today's copy.
      refresh: code !== 'invalid',
    }
  } catch (error) {
    return { ok: false, message: publicMessage(error, UNREACHABLE), refresh: false }
  }
}

export type LookupResult = { ok: true; token: string } | { ok: false; message: string }

export async function lookupOrder(number: string, phone: string): Promise<LookupResult> {
  try {
    const { token } = await send<{ token: string | null }>('/orders/lookup', { number, phone })
    return token
      ? { ok: true, token }
      : { ok: false, message: 'We can’t find an order with that ID and mobile number.' }
  } catch (error) {
    return { ok: false, message: publicMessage(error, `${UNREACHABLE} Please try again.`) }
  }
}

export type OrderSummaries = { ok: true; orders: { token: string; order: Order }[] } | { ok: false }

export async function orderSummaries(tokens: string[]): Promise<OrderSummaries> {
  try {
    const { orders } = await send<{ orders: { token: string; order: Order }[] }>('/orders/summaries', { tokens })
    return { ok: true, orders }
  } catch (error) {
    console.error(error)
    return { ok: false }
  }
}

export async function subscribe(email: string): Promise<{ saved: boolean }> {
  try {
    await send('/newsletter', { email })
    return { saved: true }
  } catch (error) {
    console.error(error)
    return { saved: false }
  }
}

/** The customer still sends their message themselves, so a failure here is not shown. */
export async function recordEnquiry(enquiry: PartyEnquiryInput): Promise<void> {
  try {
    await send('/enquiries', enquiry)
  } catch (error) {
    console.error(error)
  }
}
