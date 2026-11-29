// Time-based one-time passwords (RFC 6238, SHA-1, 6 digits, 30 seconds),
// the form authenticator apps expect.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export const STEP_SECONDS = 30

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0
  let value = 0
  let out = ''
  for (const byte of bytes) {
    value = ((value << 8) | byte) & 0xffff
    bits += 8
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31]
  return out
}

export function base32Decode(text: string): Buffer {
  let bits = 0
  let value = 0
  const out: number[] = []
  for (const char of text.toUpperCase().replace(/[\s=]/g, '')) {
    const index = ALPHABET.indexOf(char)
    if (index < 0) throw new Error('Not a base32 value.')
    value = ((value << 5) | index) & 0xffff
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(out)
}

export const newTotpSecret = (): string => base32Encode(randomBytes(20))

export function totpCode(secret: string, step: number): string {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const digest = createHmac('sha1', base32Decode(secret)).update(counter).digest()
  const offset = digest[digest.length - 1]! & 15
  const number = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000
  return String(number).padStart(6, '0')
}

/** The matching time-step, allowing one step of clock drift each way, or null. */
export function matchTotp(secret: string, code: string, now = Date.now()): number | null {
  const given = Buffer.from(code.replace(/\s+/g, ''))
  if (given.length !== 6) return null
  const current = Math.floor(now / 1000 / STEP_SECONDS)
  let match: number | null = null
  for (const step of [current - 1, current, current + 1]) {
    if (timingSafeEqual(given, Buffer.from(totpCode(secret, step)))) match = step
  }
  return match
}

/** The link authenticator apps understand. */
export function totpUri(email: string, secret: string): string {
  const label = encodeURIComponent(`Ms. Crumbini:${email}`)
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent('Ms. Crumbini')}`
}
