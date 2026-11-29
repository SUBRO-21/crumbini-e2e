// The storefront's data layer. Pages read the catalogue and settings only through here;
// in Part B these functions call the backend instead of the sample data.
import 'server-only'
import type { Category, Product, StoreSettings } from '@crumbini/core'
import { categories, products } from './seed'
import { settings } from './settings'

export async function getCategories(): Promise<Category[]> {
  return categories
}

export async function getProducts(): Promise<Product[]> {
  return products
}

export async function getProduct(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug) ?? null
}

export async function getSettings(): Promise<StoreSettings> {
  return settings
}
