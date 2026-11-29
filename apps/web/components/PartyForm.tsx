'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  addDays, kitchenDate, mailtoUrl, partyEnquiryMessage, partyEnquirySchema, partyEnquirySubject, whatsappUrl,
  type PartyEnquiryInput, type StoreSettings,
} from '@crumbini/core'
import { recordEnquiry } from '@/lib/actions'
import { useFormErrors } from '@/lib/use-form-errors'
import { Field, fieldProps } from './Field'

type Channel = 'whatsapp' | 'email'

export function PartyForm({ settings }: { settings: StoreSettings }) {
  const [values, setValues] = useState<PartyEnquiryInput>({
    kind: 'party', name: '', company: '', date: '', headCount: '', city: settings.cities[0] ?? '', details: '',
  })
  const [ready, setReady] = useState<{ channel: Channel; url: string }>()
  const [tomorrow, setTomorrow] = useState<string>()
  const [hydrated, setHydrated] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const saved = useRef('')
  const { errors, onBlur, onChange, checkAll } = useFormErrors<PartyEnquiryInput>(
    (v) => partyEnquirySchema(settings, new Date()).safeParse(v).error,
  )

  // Set after mounting: the server's idea of "tomorrow" may be a cached, older day.
  useEffect(() => {
    setTomorrow(addDays(kitchenDate(new Date()), 1))
    setHydrated(true)
  }, [])

  const set = <K extends keyof PartyEnquiryInput>(key: K, value: PartyEnquiryInput[K]) => {
    const next = { ...values, [key]: value }
    setValues(next)
    setReady(undefined)
    onChange(next, key)
  }

  const bind = (key: Exclude<keyof PartyEnquiryInput, 'kind'>) => ({
    ...fieldProps(key, errors[key]),
    value: values[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    onBlur: () => onBlur(values, key),
  })

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const channel: Channel = submitter?.value === 'email' ? 'email' : 'whatsapp'
    if (!checkAll(values, form.current)) return setReady(undefined)

    const enquiry = partyEnquirySchema(settings, new Date()).parse(values)
    const message = partyEnquiryMessage(enquiry)
    const url = channel === 'whatsapp'
      ? whatsappUrl(settings.contact.whatsapp, message)
      : mailtoUrl(settings.contact.email, partyEnquirySubject(enquiry), message)
    setReady({ channel, url })
    if (channel === 'whatsapp') window.open(url, '_blank', 'noopener,noreferrer')
    else window.location.href = url
    // Kept for the kitchen too. Opening the message comes first, so it is not blocked.
    const signature = JSON.stringify(values)
    if (saved.current === signature) return
    saved.current = signature
    void recordEnquiry(values).catch(() => {
      saved.current = ''
    })
  }

  return (
    // Without JavaScript the buttons would reload the page and lose what was typed, so wait for it.
    <form className="card checkout-block" onSubmit={onSubmit} noValidate ref={form}>
      <h2 className="subhead-flush">Tell us about it</h2>
      <fieldset className="pdp-option">
        <legend>What kind of order?</legend>
        <div className="pdp-choices">
          {(['party', 'corporate'] as const).map((kind) => (
            <label className="choice" key={kind}>
              <input type="radio" name="kind" value={kind} checked={values.kind === kind} onChange={() => set('kind', kind)} />
              <span>{kind === 'party' ? 'Party' : 'Corporate'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-grid">
        <Field id="name" label="Your name" error={errors.name} className={values.kind === 'party' ? 'span-2' : undefined}>
          <input className="input" autoComplete="name" required {...bind('name')} />
        </Field>
        {values.kind === 'corporate' && (
          <Field id="company" label="Company (optional)" error={errors.company}>
            <input className="input" autoComplete="organization" {...bind('company')} />
          </Field>
        )}
        <Field id="date" label="Date needed" error={errors.date}>
          <input className="input" type="date" min={tomorrow} required {...bind('date')} />
        </Field>
        <Field id="headCount" label="How many people?" error={errors.headCount}>
          <input className="input" inputMode="numeric" maxLength={5} required {...bind('headCount')} />
        </Field>
        <Field id="city" label="City" error={errors.city} className="span-2">
          <select
            className="select" {...fieldProps('city', errors.city)}
            value={values.city} onChange={(e) => set('city', e.target.value)}
          >
            {settings.cities.map((city) => <option key={city}>{city}</option>)}
          </select>
        </Field>
        <Field id="details" label="What do you have in mind? (optional)" error={errors.details} className="span-2">
          <textarea className="textarea" maxLength={800} placeholder="Flavours, eggless needs, theme, budget" {...bind('details')} />
        </Field>
      </div>
      <div className="actions">
        <button type="submit" value="whatsapp" className="btn btn-primary" disabled={!hydrated}>Send on WhatsApp</button>
        <button type="submit" value="email" className="btn" disabled={!hydrated}>Send by email</button>
      </div>
      <p className="field-hint">This opens a ready-written message. Your enquiry reaches us once you press send there.</p>
      <div role="status">
        {ready && (
          <p className="ready-note">
            Your message is ready. Press send in {ready.channel === 'whatsapp' ? 'WhatsApp' : 'your email app'} so it
            reaches us. Nothing opened?{' '}
            <a
              className="text-link"
              href={ready.url}
              {...(ready.channel === 'whatsapp' ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              Open it here.
            </a>
          </p>
        )}
      </div>
    </form>
  )
}
