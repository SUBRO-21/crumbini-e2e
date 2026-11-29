import type { ArtName, Tone } from '@crumbini/core'

/**
 * Photo slots. Put files in apps/web/public/photos and set the path, e.g. '/photos/hero.jpg'.
 * An empty path shows the mascot art instead.
 */
export interface MediaTile {
  photo: string
  art: ArtName
  tone: Tone
}

export const heroMedia: MediaTile = { photo: '', art: 'treat', tone: 'checker' }

export const stripMedia: MediaTile[] = [
  { photo: '', art: 'treat', tone: 'rose' },
  { photo: '', art: 'munch', tone: 'checker' },
  { photo: '', art: 'shades', tone: 'cocoa' },
  { photo: '', art: 'whisk', tone: 'pink' },
  { photo: '', art: 'kiss', tone: 'checker' },
  { photo: '', art: 'laugh', tone: 'rose' },
  { photo: '', art: 'cupcake', tone: 'cocoa' },
  { photo: '', art: 'wink', tone: 'pink' },
]

export const socialMedia: MediaTile[] = [
  { photo: '', art: 'laugh', tone: 'rose' },
  { photo: '', art: 'munch', tone: 'checker' },
  { photo: '', art: 'shades', tone: 'pink' },
  { photo: '', art: 'shush', tone: 'checker' },
  { photo: '', art: 'kiss', tone: 'cocoa' },
  { photo: '', art: 'grumpy', tone: 'checker' },
]
