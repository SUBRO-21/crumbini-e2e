'use client'

import { useEffect, useRef } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Modal behaviour for a mounted panel: focus moves in and is trapped, Escape closes,
 * the page cannot scroll, and focus goes back where it came from on close.
 */
export function useDialog<T extends HTMLElement>(onClose: () => void) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const panel = ref.current
    if (!panel) return
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    ;(panel.querySelector<HTMLElement>('[data-autofocus]') ?? panel).focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      const first = items[0]
      const last = items.at(-1)
      if (!first || !last) return event.preventDefault()
      const inside = panel.contains(document.activeElement)
      if (event.shiftKey && (!inside || document.activeElement === first)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (!inside || document.activeElement === last)) {
        event.preventDefault()
        first.focus()
      }
    }
    // Removing a line removes the focused button; pull focus back into the panel.
    const keepFocus = new MutationObserver(() => {
      if (document.activeElement === document.body) panel.focus()
    })
    keepFocus.observe(panel, { childList: true, subtree: true })
    document.addEventListener('keydown', onKey)

    return () => {
      keepFocus.disconnect()
      document.removeEventListener('keydown', onKey)
      root.style.overflow = overflow
      // The opener may be gone (the toast, say); fall back to the header's bag button.
      const target = opener?.isConnected && opener !== document.body
        ? opener
        : document.querySelector<HTMLElement>('.cart-btn')
      target?.focus({ preventScroll: true })
    }
  }, [onClose])

  return ref
}
