import 'server-only'
import type { StoreSettings } from '@crumbini/core'

/** Money is in paise. Everything marked PLACEHOLDER must be confirmed by the owner. */
export const settings: StoreSettings = {
  deliveryFee: 4900, // PLACEHOLDER
  freeDeliveryAbove: 99900, // PLACEHOLDER
  taxPercent: 5, // PLACEHOLDER: confirm with GST details
  cities: ['Bengaluru', 'Hyderabad', 'Pune'], // PLACEHOLDER
  slots: [ // PLACEHOLDER
    { id: '12-14', start: '12:00', end: '14:00' },
    { id: '16-18', start: '16:00', end: '18:00' },
    { id: '19-21', start: '19:00', end: '21:00' },
  ],
  // PLACEHOLDER: not in the specification. Real lead times and cut-offs arrive with Part B.
  preorderWindow: { minDaysAhead: 1, maxDaysAhead: 7 },
  contact: {
    phone: '+91 90000 00000', // PLACEHOLDER
    whatsapp: '919000000000', // PLACEHOLDER: fake number, replace before publishing
    email: 'hello@mscrumbini.example', // PLACEHOLDER
    instagram: 'mscrumbini', // PLACEHOLDER
  },
}
