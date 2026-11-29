import { createHash } from 'node:crypto'
import { Binary } from 'mongodb'
import { collections } from './collections'
import { InputError } from './errors'

/** Keeps photos small enough for the free cluster; callers resize before saving. */
export const MAX_PHOTO_BYTES = 220 * 1024

export async function savePhoto(data: Buffer, contentType: 'image/webp'): Promise<string> {
  if (data.byteLength === 0 || data.byteLength > MAX_PHOTO_BYTES) {
    throw new InputError('That photo is too large to store.')
  }
  const id = createHash('sha256').update(data).digest('hex')
  const { photos } = await collections()
  await photos.updateOne(
    { _id: id },
    { $setOnInsert: { data: new Binary(data), contentType, bytes: data.byteLength, createdAt: new Date() } },
    { upsert: true },
  )
  return id
}

export async function getPhoto(id: string): Promise<{ data: Uint8Array<ArrayBuffer>; contentType: string } | null> {
  if (!/^[a-f0-9]{64}$/.test(id)) return null
  const { photos } = await collections()
  const doc = await photos.findOne({ _id: id })
  return doc ? { data: new Uint8Array(doc.data.value()), contentType: doc.contentType } : null
}
