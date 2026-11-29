'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  PAYMENT_METHODS, availableDates, checkoutSchema, computeTotals, deliveryArea, formatDeliveryDate, formatMoney,
  formatSlot, longestLeadTime, paymentMethodsFor, pricingFor, unpostableNames, type DeliveryArea,
} from '@crumbini/core'
import { Art, EmptyState, OrderTotals } from '@crumbini/ui'
import { placeOrder } from '@/lib/actions'
import { rememberOrder } from '@/lib/order-history'
import { forgetPendingOrder, keyForOrder } from '@/lib/pending-order'
import { useBagStore, useDraftStore, type CheckoutDraft } from '@/lib/stores'
import { useFormErrors } from '@/lib/use-form-errors'
import { BagNotices } from './BagNotices'
import { Field, fieldProps } from './Field'
import { MenuUnavailable } from './MenuUnavailable'
import { Skeleton } from './Skeleton'
import { useBag, useStore } from './StoreProvider'

/** Long enough for the overlay to read as a step, not a flicker. */
const MIN_BAKING_MS = 1200

/** Until a whole pincode is typed, the form shows the Bengaluru choices. */
const areaOf = (pincode: string): DeliveryArea =>
  /^\d{6}$/.test(pincode.trim()) ? deliveryArea(pincode) : 'local'

export function CheckoutForm() {
  const router = useRouter()
  const { settings, menuAvailable } = useStore()
  const { lines, subtotal, hydrated } = useBag()
  const clearBag = useBagStore((s) => s.clear)
  const draft = useDraftStore((s) => s.draft)
  const update = useDraftStore((s) => s.update)
  const [placing, setPlacing] = useState(false)
  const [failure, setFailure] = useState('')
  const busy = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const overlay = useRef<HTMLDivElement>(null)

  const area = areaOf(draft.pincode)
  const local = area === 'local'
  const leadTimeDays = longestLeadTime(lines.map((l) => l.product))
  const dates = availableDates(new Date(), settings, leadTimeDays)
  const methods = PAYMENT_METHODS.filter((m) => paymentMethodsFor(settings, area).includes(m.id))
  const totals = computeTotals(subtotal, pricingFor(settings, area))
  const blocked = unpostableNames(lines.map((l) => l.product), area)
  const soldOut = [...new Set(lines.filter((l) => !l.product.inStock).map((l) => l.product.name))]
  // Anything saved earlier that is no longer on offer falls back to the first choice.
  const values: CheckoutDraft = {
    ...draft,
    date: dates.includes(draft.date) ? draft.date : dates[0] ?? '',
    slotId: settings.slots.some((s) => s.id === draft.slotId) ? draft.slotId : settings.slots[0]?.id ?? '',
    payment: methods.some((m) => m.id === draft.payment) ? draft.payment : methods[0]!.id,
  }

  const schemaFor = (v: CheckoutDraft) =>
    checkoutSchema(settings, new Date(), { area: areaOf(v.pincode), leadTimeDays })
  const { errors, onBlur, onChange, checkAll } = useFormErrors<CheckoutDraft>((v) => schemaFor(v).safeParse(v).error)

  // Fetch today's menu, so the bag is priced against it before anything is paid.
  useEffect(() => {
    router.refresh()
  }, [router])

  useEffect(() => {
    if (placing) overlay.current?.focus()
  }, [placing])

  const set = <K extends keyof CheckoutDraft>(key: K, value: CheckoutDraft[K]) => {
    update({ [key]: value })
    onChange({ ...values, [key]: value }, key)
  }

  const text = (key: 'name' | 'phone' | 'email' | 'address' | 'city' | 'state' | 'pincode' | 'note') => ({
    ...fieldProps(key, errors[key]),
    value: values[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    onBlur: () => onBlur(values, key),
  })

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy.current) return
    setFailure('')
    if (!checkAll(values, form.current)) return
    const refused = soldOut.length > 0
      ? `${soldOut.join(', ')} is sold out today`
      : blocked.length > 0 ? `${blocked.join(', ')} can only be delivered in Bengaluru` : ''
    if (refused) return fail(refused)

    const order = {
      details: { ...values },
      lines: lines.map(({ productId, selections, quantity }) => ({ productId, selections, quantity })),
      expectedTotal: totals.total,
    }

    busy.current = true
    setPlacing(true)
    // Waited for after success and failure alike, so the overlay never just flickers.
    const shown = new Promise((resolve) => setTimeout(resolve, MIN_BAKING_MS))
    try {
      const result = await placeOrder({ ...order, idempotencyKey: keyForOrder(order) }).finally(() => shown)
      if (!result.ok) {
        if (result.refresh) router.refresh()
        return fail(result.message)
      }
      forgetPendingOrder()
      rememberOrder(result.token)
      // The overlay stays up until the order page replaces this one.
      router.push(`/orders/${result.token}?new=1`)
      clearBag()
      update({ note: '' })
    } catch {
      fail('we could not reach the kitchen')
    }
  }

  function fail(reason: string) {
    const sentence = reason.replace(/\.$/, '')
    setFailure(`We couldn't place your order: ${sentence}. Your bag is saved, so please try again.`)
    busy.current = false
    setPlacing(false)
  }

  if (!hydrated) return <Skeleton rows={4} label="Loading checkout" />

  const overlayNode = placing && (
    <div className="baking-overlay" role="alertdialog" aria-modal="true" aria-label="Placing your order" tabIndex={-1} ref={overlay}>
      <Art name="whisk" className="empty-art" />
      <p className="baking-text" role="status">Preheating the oven…</p>
    </div>
  )

  if (!menuAvailable && !placing) return <MenuUnavailable />

  if (lines.length === 0) {
    if (placing) return overlayNode
    return (
      <>
        <BagNotices />
        <EmptyState art="grumpy" title="Nothing to check out yet" text="Add a treat or two to your bag first.">
          <Link href="/menu" className="btn btn-primary">Browse the menu</Link>
        </EmptyState>
      </>
    )
  }

  return (
    <>
      {overlayNode}
      <BagNotices />
      <form className="split" onSubmit={onSubmit} noValidate ref={form} inert={placing}>
        <div className="checkout-main">
          <fieldset className="card checkout-block">
            <legend className="checkout-legend"><span>1</span> Who&apos;s it for?</legend>
            <div className="form-grid">
              <Field id="name" label="Full name" error={errors.name} className="span-2">
                <input className="input" autoComplete="name" required {...text('name')} />
              </Field>
              <Field id="phone" label="Mobile number" error={errors.phone}>
                <input className="input" type="tel" inputMode="tel" autoComplete="tel-national" required {...text('phone')} />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input className="input" type="email" autoComplete="email" required {...text('email')} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="card checkout-block">
            <legend className="checkout-legend"><span>2</span> Where should we bring it?</legend>
            <div className="form-grid">
              <Field id="address" label="Address" error={errors.address} className="span-2">
                <textarea
                  className="textarea" autoComplete="street-address" required
                  placeholder="Flat, building, street, landmark" {...text('address')}
                />
              </Field>
              <Field id="city" label="City" error={errors.city}>
                <input className="input" autoComplete="address-level2" maxLength={60} required {...text('city')} />
              </Field>
              <Field id="pincode" label="Pincode" error={errors.pincode}>
                <input className="input" inputMode="numeric" autoComplete="postal-code" maxLength={6} required {...text('pincode')} />
              </Field>

              {!local && (
                <>
                  <Field id="state" label="State" error={errors.state} className="span-2">
                    <input className="input" autoComplete="address-level1" maxLength={60} required {...text('state')} />
                  </Field>
                  <div className="notice span-2" role="status">
                    <p>We post orders outside Bengaluru by India Post, so there is no delivery date or slot to pick.</p>
                    {blocked.length > 0 && (
                      <p>
                        <strong>Only available in Bengaluru:</strong> {blocked.join(', ')}.{' '}
                        <Link href="/cart" className="text-link">Edit your bag</Link> to continue.
                      </p>
                    )}
                  </div>
                </>
              )}

              {local && (
              <>
              <fieldset className="pdp-option span-2">
                <legend>Delivery date</legend>
                <div className="slot-grid">
                  {dates.map((date) => (
                    <label className="choice" key={date}>
                      <input type="radio" name="date" value={date} checked={values.date === date} onChange={() => set('date', date)} />
                      <span>{formatDeliveryDate(date)}</span>
                    </label>
                  ))}
                </div>
                {errors.date && <p className="field-error">{errors.date}</p>}
              </fieldset>
              <fieldset className="pdp-option span-2">
                <legend>Delivery slot</legend>
                <div className="slot-grid">
                  {settings.slots.map((slot) => (
                    <label className="choice" key={slot.id}>
                      <input type="radio" name="slotId" value={slot.id} checked={values.slotId === slot.id} onChange={() => set('slotId', slot.id)} />
                      <span>{formatSlot(slot)}</span>
                    </label>
                  ))}
                </div>
                {errors.slotId && <p className="field-error">{errors.slotId}</p>}
              </fieldset>
              </>
              )}

              <Field id="note" label="Note for the baker (optional)" error={errors.note} className="span-2">
                <textarea className="textarea" maxLength={200} placeholder="Write “Happy birthday Aditi” on the cake" {...text('note')} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="card checkout-block">
            <legend className="checkout-legend"><span>3</span> How would you like to pay?</legend>
            <div className="pay-grid">
              {methods.map((method) => (
                <label className="pay-option" key={method.id}>
                  <input
                    type="radio" name="payment" value={method.id}
                    checked={values.payment === method.id} onChange={() => set('payment', method.id)}
                  />
                  <span>
                    <strong>{method.label}</strong>
                    <small>{method.hint}</small>
                  </span>
                </label>
              ))}
            </div>
            <p className="field-hint">Payments run in demo mode. No real money moves until a payment gateway is connected.</p>
          </fieldset>
        </div>

        <aside className="card summary" aria-labelledby="summary-title">
          <h2 id="summary-title" className="summary-title">Order summary</h2>
          <ul className="summary-lines">
            {lines.map((line) => (
              <li key={line.key}>
                <span>
                  {line.quantity} × {line.product.name}
                  {line.label && <small>{line.label}</small>}
                </span>
                <strong>{formatMoney(line.unitPrice * line.quantity)}</strong>
              </li>
            ))}
          </ul>
          <Link href="/cart" className="text-link">Edit your bag</Link>
          <OrderTotals totals={totals} settings={settings} />
          <div role="alert">{failure && <p className="form-error">{failure}</p>}</div>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={placing}>
            {values.payment === 'cod' ? `Place order · ${formatMoney(totals.total)}` : `Pay ${formatMoney(totals.total)}`}
          </button>
        </aside>
      </form>
    </>
  )
}
