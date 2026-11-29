import Link from 'next/link'
import { favouritesFirst, type CategoryId } from '@crumbini/core'
import { Art, Bite, HowItWorks, Scallop, Shot } from '@crumbini/ui'
import sweetThings from '@crumbini/ui/assets/brand/sweet-things.svg'
import { Carousel } from '@/components/Carousel'
import { ProductCard } from '@/components/ProductCard'
import { Reveal } from '@/components/Reveal'
import { getCategories, getProducts, getSettings } from '@/lib/data'
import { heroMedia, socialMedia, stripMedia } from '@/lib/data/media'

const SIGNATURE: CategoryId[] = ['cupcakes', 'cookies', 'cakes', 'brownies']

const QUOTES = [
  'Packed like a gift. The little note made my whole week.',
  'That brownie at midnight? A love language.',
  'Eggless that doesn’t taste like an apology.',
]

export default async function HomePage() {
  const [categories, products, settings] = await Promise.all([getCategories(), getProducts(), getSettings()])
  const signature = SIGNATURE.flatMap((id) => categories.filter((c) => c.id === id))
  const handle = settings.contact.instagram

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Ms. Crumbini Bakehouse</p>
            <h1 className="hero-title">
              Life happens. <br />
              <em>Eat crumbs.</em>
            </h1>
            <p className="hero-lead">
              Cupcakes, cookies, cakes and brownies for every mood: the good days, the bad days and the 2am
              ones. Boxed with love by our cloud kitchen.
            </p>
            <div className="actions">
              <Link href="/menu" className="btn btn-primary btn-lg">Explore the menu</Link>
              <a href="#story" className="btn btn-lg">Meet Ms. Crumbini</a>
            </div>
          </div>
          <div className="hero-visual">
            <Shot art={heroMedia.art} tone={heroMedia.tone} photo={heroMedia.photo} className="hero-shot" />
            <img
              className="hero-sticker"
              src={sweetThings.src}
              // Lazy so that pages which only prefetch this one do not preload it.
              loading="lazy"
              width={208}
              height={134}
              alt="Sweet things for sweet souls"
            />
          </div>
        </div>
      </section>

      <Bite from="var(--bg)" to="var(--cocoa)" />
      <section className="section story" id="story">
        <Reveal className="container story-grid">
          <div className="story-copy">
            <h2 className="display">
              Sweet things <br />
              for sweet souls
            </h2>
            <p>
              Ms. Crumbini is the girl who believes every feeling deserves dessert. Passed the exam? Cake. Got
              ghosted? Brownie. Survived Monday? Honestly, make it a box.
            </p>
            <p>
              We are a cloud kitchen, so there is no café and no queue. You order, we bake and box it, and it
              comes to you.
            </p>
            <a href="#mood" className="btn btn-primary">Find your mood</a>
          </div>
          <Art name="whisk" className="story-art" />
        </Reveal>
      </section>
      <Scallop from="var(--cocoa)" />

      <section className="section categories anchor" id="mood">
        <Reveal className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Signature cravings</p>
              <h2 className="section-title">What&apos;s the mood today?</h2>
            </div>
            <Link href="/menu" className="text-link">View full menu</Link>
          </div>
          <div className="cat-grid">
            {signature.map((category) => (
              <Link key={category.id} href={`/menu?category=${category.id}`} className="cat-card">
                <Shot art={category.art} tone={category.tone} />
                <span className="cat-name">{category.name}</span>
                <span className="cat-blurb">{category.blurb}</span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Gone in seconds</p>
              <h2 className="section-title">The fan faves</h2>
            </div>
            <Link href="/menu" className="text-link">See everything</Link>
          </div>
          <Carousel label="The fan faves">
            {favouritesFirst(products, 8).map((product) => <ProductCard key={product.id} product={product} />)}
          </Carousel>
        </Reveal>
      </section>

      {/* Focusable so that keyboard users can pause it, as hovering does for pointers. */}
      <div className="strip" tabIndex={0} role="group" aria-label="Photo strip. Focus it to pause.">
        <div className="strip-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="strip-row" key={copy}>
              {stripMedia.map((tile, i) => (
                <div className="strip-tile" key={i}>
                  <Shot art={tile.art} tone={tile.tone} photo={tile.photo} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="section">
        <Reveal><HowItWorks /></Reveal>
      </section>

      <section className="section talk">
        <Reveal className="container">
          <div className="talk-card">
            <div className="section-head section-head-center">
              <h2 className="section-title">Loved the dessert? Don&apos;t ghost us.</h2>
              <p>Follow along for new drops, box reveals and behind-the-scenes crumbs.</p>
              <a className="handle" href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noreferrer">
                @{handle}
              </a>
            </div>
            <div className="talk-grid">
              {socialMedia.map((tile, i) => (
                <Shot key={i} art={tile.art} tone={tile.tone} photo={tile.photo} />
              ))}
            </div>
            <ul className="talk-quotes">
              {QUOTES.map((quote) => (
                <li key={quote}>
                  <blockquote>“{quote}”</blockquote>
                  <span>Sample review</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <Bite from="var(--bg)" to="var(--pink)" />
      <section className="cta-band">
        <Art name="treat" className="cta-art cta-art-start" />
        <Art name="kiss" className="cta-art cta-art-end" />
        <Reveal className="container cta-copy">
          <h2 className="section-title">Caught feelings?</h2>
          <p>Order another box. We won&apos;t judge, we&apos;ll just start preheating.</p>
          <div className="actions">
            <Link href="/menu" className="btn btn-primary btn-lg">Order now</Link>
            <Link href="/party-orders" className="btn btn-lg">Plan a celebration</Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
