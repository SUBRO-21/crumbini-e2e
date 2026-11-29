import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="login stack">
      <h1>Page not found</h1>
      <Link href="/" className="btn btn-primary self-start">Go to orders</Link>
    </main>
  )
}
