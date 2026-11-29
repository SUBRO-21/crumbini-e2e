import type { StoreSettings } from './types'

/** Money is in paise. Everything marked PLACEHOLDER must be confirmed by the owner. */
export const storeSettings: StoreSettings = {
  deliveryFee: 4900, // PLACEHOLDER: inside Bengaluru
  freeDeliveryAbove: 99900, // PLACEHOLDER
  outstation: {
    deliveryFee: 4900, // PLACEHOLDER: posting outside Bengaluru
    freeDeliveryAbove: 99900, // PLACEHOLDER
  },
  taxPercent: 5, // PLACEHOLDER: confirm with GST details
  codEnabled: false, // Stays off until the owner decides (SRS section 9).
  cities: ['Bengaluru'], // Where the kitchen delivers directly.
  slots: [ // PLACEHOLDER
    { id: '12-14', start: '12:00', end: '14:00' },
    { id: '16-18', start: '16:00', end: '18:00' },
    { id: '19-21', start: '19:00', end: '21:00' },
  ],
  // PLACEHOLDER: not in the specification. Real cut-offs and capacity are still to come.
  preorderWindow: { minDaysAhead: 1, maxDaysAhead: 7 },
  contact: {
    phone: '+91 90000 00000', // PLACEHOLDER
    whatsapp: '919000000000', // PLACEHOLDER: fake number, replace before publishing
    email: 'hello@mscrumbini.example', // PLACEHOLDER
    instagram: 'mscrumbini', // PLACEHOLDER
  },
}
