'use client'

import { usePathname } from 'next/navigation'
import { Scallop } from '@crumbini/ui'

/** The frill takes the colour of whatever sits above it: pink on Home, cream elsewhere. */
export function FooterEdge() {
  return <Scallop from={usePathname() === '/' ? 'var(--pink)' : 'var(--bg)'} />
}
