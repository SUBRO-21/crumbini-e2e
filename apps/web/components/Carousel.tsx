'use client'

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeftIcon, ArrowRightIcon } from '@crumbini/ui'

/** Native scroll snapping (swipe on touch) with arrow buttons for pointer users. */
export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdges({
      start: el.scrollLeft <= 8,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
    })
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const move = (direction: 1 | -1) => {
    const el = track.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8 })
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="carousel-controls">
        <button type="button" className="icon-btn" onClick={() => move(-1)} disabled={edges.start} aria-label="Previous">
          <ArrowLeftIcon />
        </button>
        <button type="button" className="icon-btn" onClick={() => move(1)} disabled={edges.end} aria-label="Next">
          <ArrowRightIcon />
        </button>
      </div>
      <ul className="carousel-track" ref={track} onScroll={measure}>
        {Children.map(children, (child) => <li className="carousel-slide">{child}</li>)}
      </ul>
    </div>
  )
}
