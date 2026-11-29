'use client'

import { useAction, type Action } from './useAction'

export function LoginForm({ action, codeOptional }: { action: Action; codeOptional: boolean }) {
  const { state, busy, onSubmit } = useAction(action)
  return (
    <form method="post" onSubmit={onSubmit} className="stack" noValidate>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" className="input" type="email" autoComplete="username" required />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" className="input" type="password" autoComplete="current-password" required />
      </div>
      <div className="field">
        <label htmlFor="code">6-digit code from your authenticator app</label>
        <input
          id="code" name="code" className="input" inputMode="numeric" autoComplete="one-time-code"
          maxLength={7} required={!codeOptional} aria-describedby={codeOptional ? 'code-hint' : undefined}
        />
        {codeOptional && (
          <span className="field-hint" id="code-hint">Testing mode: leave empty for the test account.</span>
        )}
      </div>
      <div role="alert">{state.error && <p className="field-error">{state.error}</p>}</div>
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>Sign in</button>
    </form>
  )
}
