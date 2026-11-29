import { collections } from './collections'
import { categories, products } from './seed-data'

/**
 * Loads the sample catalogue (SRS Appendix B). Only missing entries are added,
 * so running it again never overwrites the owner's changes.
 * Nothing is marked postable: the owner decides what can go by India Post.
 */
export async function seedCatalog(): Promise<{ categories: number; products: number }> {
  const c = await collections()
  const now = new Date()
  const stamp = { archived: false, createdAt: now, updatedAt: now }

  const categoryResult = await c.categories.bulkWrite(
    categories.map(({ id, ...category }, i) => ({
      updateOne: {
        filter: { _id: id },
        update: { $setOnInsert: { ...category, sortOrder: (i + 1) * 10, ...stamp } },
        upsert: true,
      },
    })),
  )
  const productResult = await c.products.bulkWrite(
    products.map(({ id, options = [], ...product }, i) => ({
      updateOne: {
        filter: { _id: id },
        update: {
          $setOnInsert: {
            isBestseller: false, isNew: false, isEggless: false, ...product, options,
            postable: false, vehicle: 'bike' as const, leadTimeDays: 0, photoId: null,
            sortOrder: (i + 1) * 10, ...stamp,
          },
        },
        upsert: true,
      },
    })),
  )
  return { categories: categoryResult.upsertedCount, products: productResult.upsertedCount }
}
