'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CheckIcon } from '@crumbini/ui'
import { useUiStore } from '@/lib/stores'

const DURATION = 3600

export function Toast() {
  const toast = useUiStore((s) => s.toast)
  const hide = useUiStore((s) => s.hideToast)
  const openDrawer = useUiStore((s) => s.openDrawer)
  const [held, setHeld] = useState(false)

  // Stays while hovered or focused, so there is time to reach "View bag".
  useEffect(() => {
    if (!toast || held) return
    const timer = setTimeout(hide, DURATION)
    return () => clearTimeout(timer)
  }, [toast, held, hide])

  useEffect(() => {
    if (!toast) setHeld(false)
  }, [toast])

  return (
    <div className="toast-region" role="status">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8, position: 'absolute' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <span className="toast-icon"><CheckIcon size={18} /></span>
            <span>{toast.name} added to your bag</span>
            <button type="button" className="toast-action" onClick={openDrawer}>View bag</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
