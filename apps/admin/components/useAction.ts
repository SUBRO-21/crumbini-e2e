'use client'

import { startTransition, useActionState, useEffect, useState, type FormEvent } from 'react'
import type { FormState } from '@/lib/form-state'

export type Action = (previous: FormState, data: FormData) => Promise<FormState>

/**
 * Sends a form to an action without clearing what was typed (React's own form
 * actions reset the fields, even when the action reports a problem).
 */
export function useAction(action: Action, confirmWith?: string) {
  const [state, dispatch, pending] = useActionState(action, {})
  // Buttons wait for JavaScript, so nothing is ever sent as a plain page request.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (confirmWith && !window.confirm(confirmWith)) return
    const data = new FormData(event.currentTarget)
    startTransition(() => dispatch(data))
  }

  return { state, pending, busy: pending || !ready, onSubmit }
}
