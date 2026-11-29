'use client'

import { useState, type FormEvent } from 'react'
import { fieldErrors, newsletterSchema } from '@crumbini/core'
import { CheckIcon } from '@crumbini/ui'
import { subscribe } from '@/lib/data/newsletter'

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'saved' | 'unsaved'>('idle')

  const check = (value: string) => {
    const result = newsletterSchema.safeParse({ email: value })
    return result.success ? '' : fieldErrors(result.error).email ?? ''
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const problem = check(email)
    setError(problem)
    if (problem) return
    setState('sending')
    try {
      const { saved } = await subscribe(email.trim())
      setState(saved ? 'saved' : 'unsaved')
    } catch {
      setState('unsaved')
    }
  }

  return (
    <div className="footer-news">
      <h2>Come back hungry!</h2>
      <p>New bakes and box drops, straight to your inbox.</p>
      {state === 'saved' ? (
        <p className="footer-joined" role="status"><CheckIcon /> You&apos;re on the list!</p>
      ) : (
        <>
          <form onSubmit={onSubmit} noValidate>
            <label className="sr-only" htmlFor="newsletter-email">Email address</label>
            <input
              id="newsletter-email"
              className="input"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'newsletter-error' : undefined}
              onChange={(e) => {
                setEmail(e.target.value)
                setState('idle')
                if (error && !check(e.target.value)) setError('')
              }}
              onBlur={() => email && setError(check(email))}
            />
            <button className="btn btn-primary" type="submit" disabled={state === 'sending'}>Join</button>
          </form>
          {error && <p id="newsletter-error" className="footer-note">{error}</p>}
          <p className="footer-note" role="status">
            {state === 'unsaved' && 'We couldn’t save your email yet, so you’re not on the list. Please try again later.'}
          </p>
        </>
      )}
    </div>
  )
}
