import 'server-only'
import sharp from 'sharp'
import { InputError, MAX_PHOTO_BYTES } from '@crumbini/db'

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const FORMATS = new Set(['jpeg', 'png', 'webp'])
const ATTEMPTS = [[1200, 82], [1200, 70], [1000, 62], [900, 52], [700, 45], [500, 40]] as const

const refusal = (message: string) => new InputError(message, { photo: message })

/** Checks an upload is a real photo, then turns it into a small WebP with camera data removed. */
export async function preparePhoto(file: File): Promise<Buffer> {
  if (file.size > MAX_UPLOAD_BYTES) throw refusal('Choose a photo of 5 MB or less.')
  const input = Buffer.from(await file.arrayBuffer())
  const options = { limitInputPixels: 50_000_000 }
  try {
    const { format } = await sharp(input, options).metadata()
    if (!format || !FORMATS.has(format)) throw refusal('Use a JPEG, PNG or WebP photo.')
    for (const [size, quality] of ATTEMPTS) {
      const output = await sharp(input, options)
        .rotate() // Apply the camera's orientation before it is stripped.
        .resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true })
        .webp({ quality })
        .toBuffer()
      if (output.byteLength <= MAX_PHOTO_BYTES) return output
    }
  } catch (error) {
    if (error instanceof InputError) throw error
    throw refusal('That file could not be read as a photo.')
  }
  throw refusal('That photo could not be made small enough. Try a simpler one.')
}
