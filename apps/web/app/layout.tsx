import type { Metadata, Viewport } from 'next'
import { Figtree } from 'next/font/google'
import type { ReactNode } from 'react'
import { BagBar } from '@/components/BagBar'
import { BagDrawer } from '@/components/BagDrawer'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { StoreProvider } from '@/components/StoreProvider'
import { Toast } from '@/components/Toast'
import { getProducts, getSettings } from '@/lib/data'
import type { CatalogItem } from '@/lib/types'
import { matcha } from './fonts.generated'
import '@crumbini/ui/styles/global.css'
import '@crumbini/ui/styles/layout.css'
import '@crumbini/ui/styles/home.css'
import '@crumbini/ui/styles/pages.css'
import '@crumbini/ui/styles/art.css'
import '@crumbini/ui/styles/extra.css'

const figtree = Figtree({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-figtree',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'Ms. Crumbini Bakehouse · Life Happens, Eat Crumbs', template: '%s · Ms. Crumbini' },
  description: 'Ms. Crumbini — a cloud kitchen baking cupcakes, cookies, cakes and croissants. Life happens. Eat crumbs.',
}

export const viewport: Viewport = { themeColor: '#FCF7F3' }

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [products, settings] = await Promise.all([getProducts(), getSettings()])
  const catalog: CatalogItem[] = products.map(
    ({ id, slug, name, price, options, art, tone, photo, inStock }) =>
      ({ id, slug, name, price, options, art, tone, photo, inStock }),
  )

  return (
    <html lang="en" className={`${figtree.variable} ${matcha.variable}`} data-scroll-behavior="smooth">
      <body>
        {/* Without JavaScript, nothing should stay hidden waiting to fade in. */}
        <noscript>
          <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        <a href="#main" className="skip-link">Skip to main content</a>
        <StoreProvider catalog={catalog} settings={settings}>
          <Header />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer settings={settings} />
          <BagBar />
          <BagDrawer />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  )
}
