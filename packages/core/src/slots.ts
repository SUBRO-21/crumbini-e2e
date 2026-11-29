import type { DeliverySlot, StoreSettings } from './types'

export const KITCHEN_TIME_ZONE = 'Asia/Kolkata'

const isoDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: KITCHEN_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
})

/** The calendar date ("YYYY-MM-DD") in the kitchen's time zone. */
export function kitchenDate(now: Date): string {
  return isoDay.format(now)
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** A longer lead time moves the whole window later, keeping the same number of choices. */
export function availableDates(
  now: Date,
  settings: Pick<StoreSettings, 'preorderWindow'>,
  leadTimeDays = 0,
): string[] {
  const today = kitchenDate(now)
  const { minDaysAhead, maxDaysAhead } = settings.preorderWindow
  const first = Math.max(minDaysAhead, leadTimeDays)
  const last = first + (maxDaysAhead - minDaysAhead)
  const dates: string[] = []
  for (let i = first; i <= last; i++) dates.push(addDays(today, i))
  return dates
}

const dayLabel = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short',
})

/** For example "Sun, 29 Nov". Returns the input unchanged if it is not a date. */
export function formatDeliveryDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(d.getTime()) ? date : dayLabel.format(d)
}

export function formatSlot(slot: Pick<DeliverySlot, 'start' | 'end'>): string {
  return `${slot.start}–${slot.end}`
}
