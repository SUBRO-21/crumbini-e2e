import { fileURLToPath } from 'node:url'

/** Loads the project's .env file. Values already set in the shell take priority. */
export function loadEnv(): void {
  try {
    process.loadEnvFile(fileURLToPath(new URL('../../../.env', import.meta.url)))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
}

/** Explains the usual Atlas problems without printing the connection string. */
export function explain(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  const safe = message.replace(/mongodb(\+srv)?:\/\/\S+/g, 'mongodb://[hidden]')
  if (/bad auth|Authentication failed/i.test(safe)) {
    return `${safe}\nCheck the database user name and password in MONGODB_URI.`
  }
  if (/querySrv (ECONNREFUSED|ETIMEOUT)/i.test(safe)) {
    return `${safe}\nNode could not look up the address. Add MONGODB_DNS_SERVERS="<your router's IP>" to .env.`
  }
  if (/server selection|timed out|ENOTFOUND|ECONNREFUSED|querySrv|SSL|TLS/i.test(safe)) {
    return `${safe}\nCheck that your IP address is allowed in Atlas (Network Access) and that the string is complete.`
  }
  return safe
}
