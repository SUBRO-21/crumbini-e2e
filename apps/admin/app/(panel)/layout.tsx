import type { ReactNode } from 'react'
import { Nav } from '@/components/Nav'
import { requireAdmin } from '@/lib/auth'
import { signOut } from './actions'

/** Pages check the sign-in themselves too: a layout is not re-run on every navigation. */
export default async function PanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin()
  return (
    <>
      <header className="admin-header">
        <div className="bar">
          <span className="admin-brand">Ms. Crumbini kitchen</span>
          <Nav />
          <form action={signOut}>
            <button type="submit" className="btn btn-sm" title={`Signed in as ${admin.email}`}>Sign out</button>
          </form>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </>
  )
}
