// Creates indexes and loads the sample catalogue. Safe to run again.
//   npm run db:setup                 indexes and sample catalogue
//   npm run db:setup -- --no-seed    indexes only (use this for production)
import { closeDb, ensureIndexes, getDb, seedCatalog } from '../src'
import { explain, loadEnv } from './env'

loadEnv()
try {
  const db = await getDb()
  await db.command({ ping: 1 })
  console.log(`Connected. Database: ${db.databaseName}`)
  await ensureIndexes()
  console.log('Indexes are in place.')
  if (process.argv.includes('--no-seed')) {
    console.log('Sample catalogue skipped.')
  } else {
    const added = await seedCatalog()
    console.log(`Sample catalogue: added ${added.categories} categories and ${added.products} products.`)
  }
} catch (error) {
  console.error(explain(error))
  process.exitCode = 1
} finally {
  await closeDb().catch(() => {})
}
