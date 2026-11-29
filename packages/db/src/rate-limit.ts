import { collections } from './collections'
import { isDuplicate } from './errors'

/** Counts an attempt and says whether it is within the limit for the current window. */
export async function allowAttempt(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): Promise<boolean> {
  const { rateLimits } = await collections()
  const window = Math.floor(now / windowMs)
  const update = () =>
    rateLimits.findOneAndUpdate(
      { _id: `${key}:${window}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) } },
      { upsert: true, returnDocument: 'after' },
    )
  // Two first attempts at once can both try to insert; the second try then updates.
  const doc = await update().catch((error: unknown) => {
    if (!isDuplicate(error)) throw error
    return update()
  })
  return (doc?.count ?? 1) <= limit
}

export async function clearAttempts(key: string, windowMs: number, now = Date.now()): Promise<void> {
  const { rateLimits } = await collections()
  await rateLimits.deleteOne({ _id: `${key}:${Math.floor(now / windowMs)}` })
}
