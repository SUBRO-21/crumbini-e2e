// A test owner with no authenticator, for trying the admin on this computer.
//   npm run admin:dummy               create it, or give it a new password
//   npm run admin:dummy -- --remove   delete it
import { randomBytes } from 'node:crypto'
import {
  closeDb, ensureIndexes, findOwner, getDb, removeTestOwner, saveOwner, twoFactorOptional,
} from '../src'
import { explain, loadEnv } from './env'

const EMAIL = 'dummy@crumbini.local'

loadEnv()
try {
  const db = await getDb()
  if (process.argv.includes('--remove')) {
    console.log((await removeTestOwner(EMAIL)) ? 'Test account removed.' : 'There is no test account.')
  } else {
    if (!twoFactorOptional()) throw new Error('Add ADMIN_ALLOW_NO_2FA="1" to .env first. Nothing was changed.')
    if (!db.databaseName.endsWith('_dev')) {
      throw new Error(`"${db.databaseName}" is not a development database. Nothing was changed.`)
    }
    if ((await findOwner(EMAIL))?.totpSecret) {
      throw new Error(`${EMAIL} is a real account with an authenticator. Nothing was changed.`)
    }
    await ensureIndexes()
    const password = randomBytes(12).toString('base64url')
    await saveOwner(EMAIL, password, null)
    console.log(`Test account saved in ${db.databaseName}.`)
    console.log(`  Email:    ${EMAIL}`)
    console.log(`  Password: ${password}`)
    console.log('  Code:     leave empty')
  }
} catch (error) {
  console.error(explain(error))
  process.exitCode = 1
} finally {
  await closeDb().catch(() => {})
}
