import { describe, expect, it } from 'vitest'
import {
  amountToFreeDelivery, availableDates, checkoutSchema, clampQuantity, computeTotals, createOrderId,
  fieldErrors, filterProducts, formatMoney, kitchenDate, lineKey, normalisePhone, parseProductFilters,
  partyEnquiryMessage, partyEnquirySchema, priceSelection, relatedProducts, whatsappUrl,
  type Product, type StoreSettings,
} from '../src'

const settings: StoreSettings = {
  deliveryFee: 4900, freeDeliveryAbove: 99900, taxPercent: 5,
  cities: ['Bengaluru', 'Pune'],
  slots: [{ id: 'noon', start: '12:00', end: '14:00' }],
  preorderWindow: { minDaysAhead: 1, maxDaysAhead: 3 },
  contact: { phone: '+91 90000 00000', whatsapp: '919000000000', email: 'a@b.example', instagram: 'x' },
}

const product = (over: Partial<Product>): Product => ({
  id: 'p', slug: 'p', name: 'Plain', category: 'cookies', price: 10000, shortDescription: '', description: '',
  rating: 0, reviews: 0, tags: [], allergens: [], weight: '', inStock: true, art: 'wink', tone: 'pink', ...over,
})

describe('money', () => {
  it('formats paise in en-IN rupees', () => {
    expect(formatMoney(12900)).toBe('₹129')
    expect(formatMoney(12345600)).toBe('₹1,23,456')
    expect(formatMoney(645)).toBe('₹6.45')
  })
})

describe('pricing', () => {
  it('charges delivery below the threshold and taxes only the food', () => {
    expect(computeTotals(12900, settings)).toEqual({ subtotal: 12900, discount: 0, delivery: 4900, tax: 645, total: 18445 })
  })
  it('is free exactly at the threshold', () => {
    expect(computeTotals(99900, settings).delivery).toBe(0)
    expect(computeTotals(99899, settings).delivery).toBe(4900)
    expect(amountToFreeDelivery(99000, settings)).toBe(900)
    expect(amountToFreeDelivery(120000, settings)).toBe(0)
  })
  it('taxes subtotal minus discount', () => {
    expect(computeTotals(20000, settings, 5000).tax).toBe(750)
  })
  it('charges nothing for an empty bag', () => {
    expect(computeTotals(0, settings).total).toBe(0)
  })
  it('prices options and falls back to the default for unknown choices', () => {
    const p = product({
      options: [{
        id: 'box', name: 'Box',
        choices: [{ id: '1', label: 'Single', priceDelta: 0 }, { id: '4', label: 'Box of 4', priceDelta: 25000 }],
      }],
    })
    expect(priceSelection(p, { box: '4' })).toEqual({ selections: { box: '4' }, unitPrice: 35000, label: 'Box of 4' })
    expect(priceSelection(p, { box: 'nope' }).unitPrice).toBe(10000)
    expect(lineKey('p', { b: '2', a: '1' })).toBe('p|a=1|b=2')
  })
  it('keeps quantities within 1 to 50', () => {
    expect([clampQuantity(0), clampQuantity(51), clampQuantity(2.9), clampQuantity(NaN)]).toEqual([1, 50, 2, 1])
  })
})

describe('dates', () => {
  it('uses the India calendar day, not UTC', () => {
    const lateEvening = new Date('2026-11-28T19:00:00Z') // 00:30 on the 29th in India
    expect(kitchenDate(lateEvening)).toBe('2026-11-29')
    expect(availableDates(lateEvening, settings)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02'])
  })
})

describe('checkout validation', () => {
  const now = new Date('2026-11-28T06:00:00Z')
  const good = {
    name: 'Aditi', phone: '+91 98765 43210', email: 'a@example.com', address: '12 Rose Street', city: 'Pune',
    pincode: '411001', date: '2026-11-29', slotId: 'noon', note: '', payment: 'upi' as const,
  }
  it('accepts a complete order and normalises the phone number', () => {
    expect(checkoutSchema(settings, now).parse(good).phone).toBe('9876543210')
    expect(normalisePhone('09876543210')).toBe('9876543210')
    expect(normalisePhone('9198765432')).toBe('9198765432')
  })
  it('returns the specified messages', () => {
    const result = checkoutSchema(settings, now).safeParse({
      ...good, name: '', phone: '12345', email: 'x@', address: 'short', pincode: '12',
    })
    expect(result.success).toBe(false)
    if (result.success) return
    expect(fieldErrors(result.error)).toEqual({
      name: 'Add your name so we know who the crumbs are for.',
      phone: 'Enter a 10-digit mobile number, e.g. 98765 43210.',
      email: 'Enter an email like name@example.com for your receipt.',
      address: 'Add a house number and street so our rider can find you.',
      pincode: 'Pincodes have 6 digits.',
    })
  })
  it('refuses same-day delivery', () => {
    expect(checkoutSchema(settings, now).safeParse({ ...good, date: '2026-11-28' }).success).toBe(false)
  })
})

describe('party enquiries', () => {
  const schema = partyEnquirySchema(settings, new Date('2026-11-28T06:00:00Z'))
  const base = {
    kind: 'party' as const, name: 'Aditi', company: 'Ignored', date: '2026-12-05', headCount: '25',
    city: 'Pune', details: '',
  }
  it('separates a missing date from a date that is too early', () => {
    const missing = schema.safeParse({ ...base, date: '' })
    const early = schema.safeParse({ ...base, date: '2026-11-28' })
    expect(!missing.success && fieldErrors(missing.error).date).toBe('Pick the date you need the order.')
    expect(!early.success && fieldErrors(early.error).date).toBe('We bake to order, so choose tomorrow or later.')
  })
  it('writes the message and leaves out the company for parties', () => {
    const text = partyEnquiryMessage(schema.parse(base))
    expect(text).toContain('Number of people: 25')
    expect(text).not.toContain('Company')
    expect(whatsappUrl('91 90000', 'a b&c')).toBe('https://wa.me/9190000?text=a%20b%26c')
  })
})

describe('catalogue', () => {
  const list = [
    product({ id: '1', name: 'Choc Cookie', price: 300 }),
    product({ id: '2', name: 'Lemon Cupcake', category: 'cupcakes', price: 100, isEggless: true }),
    product({ id: '3', name: 'Brownie', category: 'brownies', price: 200, tags: ['chocolate'], isBestseller: true }),
  ]
  it('parses URL filters and ignores unknown values', () => {
    expect(parseProductFilters({ category: 'zzz', sort: 'bad', eggless: '1' }, ['cookies']))
      .toEqual({ category: undefined, q: undefined, eggless: true, sort: 'featured' })
  })
  it('searches, filters and sorts without changing the input', () => {
    expect(filterProducts(list, { q: 'choc' }).map((p) => p.id)).toEqual(['1', '3'])
    expect(filterProducts(list, { eggless: true }).map((p) => p.id)).toEqual(['2'])
    expect(filterProducts(list, { sort: 'price-asc' }).map((p) => p.id)).toEqual(['2', '3', '1'])
    expect(list.map((p) => p.id)).toEqual(['1', '2', '3'])
  })
  it('recommends the same category, then bestsellers', () => {
    const more = [...list, product({ id: '4' })]
    expect(relatedProducts(list[0]!, more).map((p) => p.id)).toEqual(['4', '3'])
  })
  it('makes readable order ids', () => {
    expect(createOrderId()).toMatch(/^MC-[2-9A-HJ-NP-Z]{8}$/)
  })
})
