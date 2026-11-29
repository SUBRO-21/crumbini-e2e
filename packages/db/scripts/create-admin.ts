// Creates the owner account, or resets its password and authenticator.
// Run it yourself in a terminal: npm run admin:create
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import {
  MIN_PASSWORD_LENGTH, closeDb, ensureIndexes, findOwner, matchTotp, newTotpSecret, saveOwner, totpUri,
} from '../src'
import { explain, loadEnv } from './env'

loadEnv()

if (!process.stdin.isTTY) {
  console.error('Run this in your own terminal, so your password can be typed without being shown.')
  process.exit(1)
}

let hidden = false
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk)
    done()
  },
})
const input = createInterface({ input: process.stdin, output, terminal: true })

function ask(question: string, secret = false): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(question)
    hidden = secret
    input.question('', (answer) => {
      hidden = false
      if (secret) process.stdout.write('\n')
      resolve(answer)
    })
  })
}

try {
  await ensureIndexes()
  const email = (await ask('Owner email: ')).trim()
  if (await findOwner(email)) {
    const answer = await ask('This account exists. Reset its password and authenticator? (yes/no): ')
    if (answer.trim().toLowerCase() !== 'yes') throw new Error('Nothing was changed.')
  }
  const password = await ask(`Password (at least ${MIN_PASSWORD_LENGTH} characters, not shown): `, true)
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error('That password is too short. Nothing was changed.')
  if ((await ask('Type the password again: ', true)) !== password) {
    throw new Error('The passwords differ. Nothing was changed.')
  }

  const secret = newTotpSecret()
  console.log('\nIn your authenticator app choose "enter a setup key" (time-based) and type:')
  console.log(`  ${secret.match(/.{1,4}/g)!.join(' ')}`)
  console.log(`Or, if the app accepts a link:\n  ${totpUri(email, secret)}\n`)

  let confirmed = false
  for (let attempt = 0; attempt < 3 && !confirmed; attempt++) {
    confirmed = matchTotp(secret, await ask('Enter the 6-digit code the app shows: ')) !== null
    if (!confirmed) console.log('That code does not match. Check the key and your computer clock.')
  }
  if (!confirmed) throw new Error('The code could not be confirmed. Nothing was changed.')

  await saveOwner(email, password, secret)
  console.log('Saved. Clear this terminal, then sign in to the admin app with your next code.')
} catch (error) {
  console.error(explain(error))
  process.exitCode = 1
} finally {
  input.close()
  await closeDb().catch(() => {})
}
