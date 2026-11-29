// Tracking links for orders placed or opened in this browser. The orders
// themselves live in the kitchen's database.
const KEY = 'crumbini-order-links'
const KEEP = 20

export function readOrderTokens(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((t): t is string => typeof t === 'string') : []
  } catch {
    return []
  }
}

export function rememberOrder(token: string): void {
  try {
    const others = readOrderTokens().filter((t) => t !== token)
    localStorage.setItem(KEY, JSON.stringify([token, ...others].slice(0, KEEP)))
  } catch {
    // A browser that blocks storage still shows the order page it is on.
  }
}
