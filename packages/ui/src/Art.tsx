import type { ArtName, Tone } from '@crumbini/core'

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

/** Single-colour mascot art. Decorative: the surrounding text carries the meaning. */
export function Art({ name, className }: { name: ArtName; className?: string }) {
  return <span className={cx('art', `art-${name}`, className)} aria-hidden="true" />
}

/** A photo frame that falls back to mascot art when there is no photo. */
export function Shot({ art, tone, photo, alt = '', className }: {
  art: ArtName
  tone: Tone
  photo?: string
  alt?: string
  className?: string
}) {
  return (
    <div className={cx('shot', `shot-${tone}`, className)}>
      {photo
        // eslint-disable-next-line @next/next/no-img-element -- this package does not depend on Next.js
        ? <img src={photo} alt={alt} loading="lazy" decoding="async" />
        : <Art name={art} />}
    </div>
  )
}
