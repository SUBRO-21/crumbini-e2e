// One key per distinct order attempt. Sending the same order again, even after a
// reload or a lost connection, reuses it, so only one order is ever created.
const KEY = 'crumbini-pending-order'

let memory: { signature: string; key: string } | null = null

function randomKey(): string {
  // getRandomValues also works on a phone opening the site over plain http.
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('')
}

export function keyForOrder(order: unknown): string {
  const signature = JSON.stringify(order)
  try {
    memory = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? memory
  } catch {
    // Keep the copy in memory.
  }
  if (memory?.signature !== signature) memory = { signature, key: randomKey() }
  try {
    localStorage.setItem(KEY, JSON.stringify(memory))
  } catch {
    // The copy in memory still covers retries on this page.
  }
  return memory.key
}

export function forgetPendingOrder(): void {
  memory = null
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was stored.
  }
}
