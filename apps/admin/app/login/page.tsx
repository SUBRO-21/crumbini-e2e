import type { Metadata } from 'next'
import { connection } from 'next/server'
import { twoFactorOptional } from '@crumbini/db'
import { LoginForm } from '@/components/LoginForm'
import { signIn } from './actions'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage() {
  await connection() // The setting is read when the page is asked for, not when it is built.
  return (
    <main className="login">
      <div className="card stack">
        <h1>Kitchen admin</h1>
        <LoginForm action={signIn} codeOptional={twoFactorOptional()} />
        <p className="field-hint">
          No account yet? The owner creates it on this computer with <code>npm run admin:create</code>.
        </p>
      </div>
    </main>
  )
}
