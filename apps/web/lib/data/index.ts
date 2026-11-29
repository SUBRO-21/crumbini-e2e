// The storefront's data layer. Pages read the menu and settings only through here.
import 'server-only'
import { cache } from 'react'
import { storeSettings, type Category, type Product, type StoreSettings } from '@crumbini/core'
import { adminJson } from '@/lib/api'

/** Fetched once per request, so the kitchen's changes show on the next page view. */
export const getMenu = cache(() => adminJson<{ categories: Category[]; products: Product[] }>('/catalog'))

export async function getCategories(): Promise<Category[]> {
  return (await getMenu()).categories
}

export async function getProducts(): Promise<Product[]> {
  return (await getMenu()).products
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null
}

export async function getSettings(): Promise<StoreSettings> {
  return storeSettings
}
