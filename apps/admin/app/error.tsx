'use client'

export default function ErrorScreen({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="login stack">
      <h1>Something went wrong</h1>
      <p>
        Check that the database connection string in the settings is correct and that this computer&apos;s
        address is allowed in Atlas, then try again.
      </p>
      <button type="button" className="btn btn-primary self-start" onClick={() => retry()}>Try again</button>
    </main>
  )
}
