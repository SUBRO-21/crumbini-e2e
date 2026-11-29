import type { Metadata } from 'next'
import { formatDeliveryDate } from '@crumbini/core'
import { listEnquiries, listSubscribers } from '@crumbini/db'
import { CopyButton } from '@/components/CopyButton'
import { requireAdmin } from '@/lib/auth'
import { kitchenStamp } from '@/lib/dates'

export const metadata: Metadata = { title: 'Enquiries' }

export default async function EnquiriesPage() {
  await requireAdmin()
  const [enquiries, subscribers] = await Promise.all([listEnquiries(), listSubscribers()])

  return (
    <>
      <div className="page-head"><h1>Party and corporate enquiries</h1></div>
      {enquiries.length === 0 ? (
        <p className="card">No enquiries yet.</p>
      ) : (
        <>
          <p className="muted">
            The form does not ask for contact details: the customer sends the same message on WhatsApp or email.
          </p>
          <ul className="rows">
            {enquiries.map((e) => (
              <li key={e.id} className="card">
                <strong>{e.name}{e.company && e.kind === 'corporate' ? `, ${e.company}` : ''}</strong>
                {' · '}{e.kind === 'party' ? 'Party' : 'Corporate'} for {e.headCount} people
                <br />
                Needed {formatDeliveryDate(e.date)} ({e.date}) in {e.city}
                {e.details && <><br />{e.details}</>}
                <br />
                <span className="muted">Received {kitchenStamp(e.createdAt)}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="page-head" style={{ marginTop: 32 }}>
        <h2>Newsletter sign-ups ({subscribers.length})</h2>
        {subscribers.length > 0 && (
          <CopyButton value={subscribers.map((s) => s._id).join(', ')} label="all email addresses" />
        )}
      </div>
      {subscribers.length === 0 ? (
        <p className="card">Nobody has signed up yet.</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th scope="col">Email</th><th scope="col">Signed up</th></tr></thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s._id}><td>{s._id}</td><td>{kitchenStamp(s.createdAt)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
