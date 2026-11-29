import { newsletterSchema, partyEnquirySchema, storeSettings } from '@crumbini/core'
import { collections, type EnquiryDoc, type SubscriberDoc } from './collections'
import { parseInput } from './errors'

export async function saveEnquiry(input: unknown, now = new Date()): Promise<void> {
  const data = parseInput(partyEnquirySchema(storeSettings, now), input)
  const { enquiries } = await collections()
  await enquiries.insertOne({ ...data, createdAt: now })
}

/** Signing up twice keeps one entry. */
export async function addSubscriber(input: unknown): Promise<void> {
  const { email } = parseInput(newsletterSchema, input)
  const { subscribers } = await collections()
  await subscribers.updateOne(
    { _id: email.toLowerCase() },
    { $setOnInsert: { createdAt: new Date() } },
    { upsert: true },
  )
}

export async function listEnquiries(limit = 200): Promise<(EnquiryDoc & { id: string })[]> {
  const { enquiries } = await collections()
  const docs = await enquiries.find().sort({ createdAt: -1 }).limit(limit).toArray()
  return docs.map(({ _id, ...rest }) => ({ ...rest, id: _id.toHexString() }))
}

export async function listSubscribers(limit = 1000): Promise<SubscriberDoc[]> {
  const { subscribers } = await collections()
  return subscribers.find().sort({ createdAt: -1 }).limit(limit).toArray()
}
