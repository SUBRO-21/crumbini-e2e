'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import type { ProductFilters } from '@crumbini/core'
import { SearchIcon } from '@crumbini/ui'

/** The filters live in the URL, so a filtered menu can be shared and survives reload. */
export function MenuToolbar({ categories, filters }: {
  categories: { id: string; name: string }[]
  filters: ProductFilters
}) {
  const router = useRouter()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()
  const urlQuery = filters.q ?? ''
  const [query, setQuery] = useState(urlQuery)
  /** What is in the search box right now, readable from timers. */
  const typed = useRef(urlQuery)
  /** Searches this box has sent to the URL that have not come back yet. */
  const pendingQueries = useRef<string[]>([])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** The parameters the URL is heading for, which can be ahead of what it shows. */
  const intended = useRef(params.toString())

  useEffect(() => {
    if (!pending) intended.current = params.toString()
  }, [params, pending])

  useEffect(() => {
    const ours = pendingQueries.current.indexOf(urlQuery)
    if (ours >= 0) {
      // Our own search arriving, possibly while more is being typed: leave the box alone.
      pendingQueries.current.splice(0, ours + 1)
      return
    }
    // A search from elsewhere (back button, a link) replaces what is typed.
    clearTimeout(timer.current)
    pendingQueries.current = []
    typed.current = urlQuery
    setQuery(urlQuery)
  }, [urlQuery])

  useEffect(() => () => clearTimeout(timer.current), [])

  function apply(changes: Record<string, string | undefined>) {
    // Include anything still waiting in the search box, so no filter overwrites another.
    clearTimeout(timer.current)
    const q = typed.current.trim()
    if (q !== (pendingQueries.current.at(-1) ?? urlQuery)) pendingQueries.current.push(q)
    const next = new URLSearchParams(intended.current)
    for (const [key, value] of Object.entries({ q: q || undefined, ...changes })) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    const search = next.toString()
    intended.current = search
    startTransition(() => router.replace(search ? `/menu?${search}` : '/menu', { scroll: false }))
  }

  function onSearch(value: string) {
    setQuery(value)
    typed.current = value
    clearTimeout(timer.current)
    timer.current = setTimeout(() => apply({}), 300)
  }

  const chips = [{ id: '', name: 'All treats' }, ...categories]

  return (
    <div className="menu-toolbar" aria-busy={pending}>
      <div className="menu-cats" role="group" aria-label="Categories">
        {chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className="chip"
            aria-pressed={(filters.category ?? '') === chip.id}
            onClick={() => apply({ category: chip.id || undefined })}
          >
            {chip.name}
          </button>
        ))}
      </div>
      <form className="menu-filters" role="search" onSubmit={(e) => { e.preventDefault(); apply({}) }}>
        <div className="search-field">
          <SearchIcon size={20} />
          <label className="sr-only" htmlFor="menu-search">Search the menu</label>
          <input
            id="menu-search"
            className="input"
            type="search"
            placeholder="Search e.g. chocolate"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            checked={filters.eggless}
            onChange={(e) => apply({ eggless: e.target.checked ? '1' : undefined })}
          />
          <span className="toggle-track" aria-hidden="true"><span /></span>
          Eggless only
        </label>
        <label className="sort-field">
          Sort
          <select
            className="select"
            value={filters.sort}
            onChange={(e) => apply({ sort: e.target.value === 'featured' ? undefined : e.target.value })}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </form>
    </div>
  )
}
