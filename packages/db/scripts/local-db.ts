// A throwaway MongoDB on this computer, for testing without Atlas. Data is lost on exit.
//   npm run db:local
//   Then start the apps with MONGODB_URI set to the address printed below.
import { MongoMemoryReplSet } from 'mongodb-memory-server-core'

const server = await MongoMemoryReplSet.create({
  replSet: { count: 1 },
  instanceOpts: [{ port: 27027 }],
})
console.log(`Local MongoDB ready at ${server.getUri()}`)

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void server.stop().then(() => process.exit(0))
  })
}
