'use client'

import type { ReactNode } from 'react'
import { useAction, type Action } from './useAction'

/** A form around one admin action, with its result announced underneath. */
export function ActionForm({ action, submit, primary = false, confirm, className, children }: {
  action: Action
  /** The button's label: say what will happen. */
  submit: string
  primary?: boolean
  /** Asked before a change that is hard to undo. Name what is affected. */
  confirm?: string
  className?: string
  children?: ReactNode
}) {
  const { state, busy, onSubmit } = useAction(action, confirm)
  return (
    <form method="post" onSubmit={onSubmit} className={className} noValidate>
      {children}
      <button type="submit" className={primary ? 'btn btn-sm btn-primary' : 'btn btn-sm'} disabled={busy}>
        {submit}
      </button>
      <span role="status" className="form-result">
        {state.error ? <span className="field-error">{state.error}</span> : state.done}
      </span>
    </form>
  )
}
