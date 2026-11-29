import {
  createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID, scrypt, timingSafeEqual,
} from 'node:crypto'
import { ConfigError } from './client'
import { collections, type AdminDoc } from './collections'
import { InputError } from './errors'
import { allowAttempt, clearAttempts } from './rate-limit'
import { matchTotp } from './totp'

export const SESSION_HOURS = 12
export const MIN_PASSWORD_LENGTH = 12
const LOGIN_WINDOW_MS = 15 * 60 * 1000
const MAX_PER_EMAIL = 5
const MAX_PER_ADDRESS = 20

const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFKC'), salt, 32, COST, (error, key) => (error ? reject(error) : resolve(key)))
  })
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await derive(password, salt)
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [kind, salt, hash] = stored.split('$')
  if (kind !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'base64')
  const actual = await derive(password, Buffer.from(salt, 'base64'))
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

function secretKey(): Buffer {
  const secret = process.env.APP_SECRET?.trim() ?? ''
  if (secret.length < 32) throw new ConfigError('APP_SECRET must be at least 32 characters. See .env.example.')
  return createHash('sha256').update(secret).digest()
}

/** Two-factor secrets are encrypted, so a copy of the database alone cannot make codes. */
export function seal(text: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', secretKey(), iv)
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString('base64')).join('.')
}

export function unseal(sealed: string): string {
  const [iv, tag, data] = sealed.split('.').map((part) => Buffer.from(part, 'base64'))
  if (!iv || !tag || !data) throw new Error('Unreadable secret.')
  const decipher = createDecipheriv('aes-256-gcm', secretKey(), iv, { authTagLength: 16 })
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}

const normaliseEmail = (email: string) => email.trim().toLowerCase()

export async function findOwner(email: string): Promise<AdminDoc | null> {
  const { admins } = await collections()
  return admins.findOne({ email: normaliseEmail(email) })
}

/**
 * Whether the test account without an authenticator may be used. It has to be switched
 * on, and never works in a production build, which every hosted copy of the app is.
 */
export function twoFactorOptional(): boolean {
  return process.env.ADMIN_ALLOW_NO_2FA === '1' && process.env.NODE_ENV !== 'production'
}

/**
 * Creates the owner, or replaces their password and authenticator and signs them out.
 * A null secret makes a test account with no authenticator.
 */
export async function saveOwner(email: string, password: string, totpSecret: string | null): Promise<void> {
  if (totpSecret === null && !twoFactorOptional()) {
    throw new InputError('An account without an authenticator is only allowed for local testing.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new InputError('Enter a valid email address.')
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new InputError(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`)
  }
  const { admins, sessions } = await collections()
  const doc = await admins.findOneAndUpdate(
    { email: normaliseEmail(email) },
    {
      $set: {
        passwordHash: await hashPassword(password),
        totpSecret: totpSecret === null ? '' : seal(totpSecret),
        lastTotpStep: 0,
      },
      $setOnInsert: { _id: randomUUID(), role: 'owner', createdAt: new Date() },
    },
    { upsert: true, returnDocument: 'after' },
  )
  if (doc) await sessions.deleteMany({ adminId: doc._id })
}

export type LoginResult =
  | { ok: true; token: string; expiresAt: Date }
  | { ok: false; reason: 'invalid' | 'too_many' }

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

/** Compared against when no account matches, so both cases take about as long. */
let decoy: Promise<string> | undefined

export async function logIn(
  { email, password, code, address }: { email: string; password: string; code: string; address: string },
  now = Date.now(),
): Promise<LoginResult> {
  const emailKey = `login-email:${normaliseEmail(email).slice(0, 200)}`
  const withinAddress = await allowAttempt(`login-ip:${address}`, MAX_PER_ADDRESS, LOGIN_WINDOW_MS, now)
  const withinEmail = await allowAttempt(emailKey, MAX_PER_EMAIL, LOGIN_WINDOW_MS, now)
  if (!withinAddress || !withinEmail) return { ok: false, reason: 'too_many' }

  const admin = await findOwner(email)
  decoy ??= hashPassword(randomBytes(24).toString('hex'))
  const passwordOk = await verifyPassword(password.slice(0, 200), admin?.passwordHash ?? (await decoy))
  if (!admin || !passwordOk) return { ok: false, reason: 'invalid' }

  const { admins, sessions } = await collections()
  if (admin.totpSecret) {
    const step = matchTotp(unseal(admin.totpSecret), code, now)
    if (step === null) return { ok: false, reason: 'invalid' }
    // Claiming the time-step atomically stops one code being used twice.
    const claimed = await admins.updateOne(
      { _id: admin._id, lastTotpStep: { $lt: step } },
      { $set: { lastTotpStep: step } },
    )
    if (claimed.modifiedCount === 0) return { ok: false, reason: 'invalid' }
  } else if (!twoFactorOptional()) {
    return { ok: false, reason: 'invalid' }
  }

  await clearAttempts(emailKey, LOGIN_WINDOW_MS, now)
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(now + SESSION_HOURS * 60 * 60 * 1000)
  await sessions.insertOne({ _id: hashToken(token), adminId: admin._id, expiresAt })
  return { ok: true, token, expiresAt }
}

export interface SignedInAdmin {
  id: string
  email: string
  role: 'owner'
}

export async function getSessionAdmin(token: string, now = new Date()): Promise<SignedInAdmin | null> {
  if (!token) return null
  const { admins, sessions } = await collections()
  const session = await sessions.findOne({ _id: hashToken(token), expiresAt: { $gt: now } })
  if (!session) return null
  const admin = await admins.findOne({ _id: session.adminId })
  if (!admin || (!admin.totpSecret && !twoFactorOptional())) return null
  return { id: admin._id, email: admin.email, role: admin.role }
}

/** Removes a test account. An account protected by an authenticator is left alone. */
export async function removeTestOwner(email: string): Promise<boolean> {
  const { admins, sessions } = await collections()
  const admin = await admins.findOneAndDelete({ email: normaliseEmail(email), totpSecret: '' })
  if (admin) await sessions.deleteMany({ adminId: admin._id })
  return admin !== null
}

export async function logOut(token: string): Promise<void> {
  const { sessions } = await collections()
  await sessions.deleteOne({ _id: hashToken(token) })
}
