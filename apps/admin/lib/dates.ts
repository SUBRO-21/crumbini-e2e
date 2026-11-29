import { KITCHEN_TIME_ZONE } from '@crumbini/core'

const stamp = new Intl.DateTimeFormat('en-IN', {
  timeZone: KITCHEN_TIME_ZONE, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
})

/** A moment shown in kitchen time. */
export const kitchenStamp = (value: Date | string): string => stamp.format(new Date(value))
