import type { Product, Selections } from '@crumbini/core'

/** The slice of a product the browser needs to price and show the bag. */
export type CatalogItem = Pick<
  Product,
  'id' | 'slug' | 'name' | 'price' | 'options' | 'art' | 'tone' | 'photo' | 'inStock'
>

export interface BagLine {
  key: string
  productId: string
  selections: Selections
  quantity: number
}
