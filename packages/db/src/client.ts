import { setServers } from 'node:dns'
import { setServers as setPromiseServers } from 'node:dns/promises'
import { MongoClient, type Db } from 'mongodb'

export class ConfigError extends Error {}

export const DEFAULT_DB = 'crumbini_dev'

// Kept on globalThis so development reloads reuse one connection pool.
const cache = globalThis as unknown as { crumbiniMongo?: Promise<MongoClient> }

function connectionString(): string {
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) {
    throw new ConfigError('MONGODB_URI is empty. Paste your Atlas connection string into the .env file.')
  }
  if (uri.includes('<db_password>')) {
    throw new ConfigError('MONGODB_URI still contains <db_password>. Replace it with the database user password.')
  }
  return uri
}

/**
 * Node on some Windows computers asks a DNS server that is not there, so Atlas
 * addresses fail with "querySrv ECONNREFUSED". MONGODB_DNS_SERVERS (for example
 * your router's address) overrides it. Leave it unset everywhere else.
 */
function applyDnsOverride(): void {
  const servers = process.env.MONGODB_DNS_SERVERS?.split(',').map((s) => s.trim()).filter(Boolean)
  if (!servers?.length) return
  // The driver uses the promise-based lookups, which keep their own server list
  // once something else (Next.js, for one) has loaded them.
  setServers(servers)
  setPromiseServers(servers)
}

function connect(): Promise<MongoClient> {
  const uri = connectionString()
  applyDnsOverride()
  return new MongoClient(uri, {
    appName: 'ms-crumbini',
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  }).connect()
}

export function getClient(): Promise<MongoClient> {
  cache.crumbiniMongo ??= connect()
    .catch((error: unknown) => {
      // Let the next request try again instead of keeping a failed connection.
      delete cache.crumbiniMongo
      throw error
    })
  return cache.crumbiniMongo
}

export async function getDb(): Promise<Db> {
  const client = await getClient()
  return client.db(process.env.MONGODB_DB?.trim() || DEFAULT_DB)
}

export async function closeDb(): Promise<void> {
  const pending = cache.crumbiniMongo
  delete cache.crumbiniMongo
  if (pending) await (await pending).close()
}
