'use client'

import { defaultSelections } from '@crumbini/core'
import { PlusIcon } from '@crumbini/ui'
import { useBagStore, useUiStore } from '@/lib/stores'
import { useStore } from './StoreProvider'

export function AddButton({ productId, name, disabled }: { productId: string; name: string; disabled: boolean }) {
  const { catalog, hydrated } = useStore()
  const add = useBagStore((s) => s.add)
  const showToast = useUiStore((s) => s.showToast)

  return (
    <button
      type="button"
      className="btn btn-sm"
      // Adding before the saved bag has loaded would be overwritten by it.
      disabled={disabled || !hydrated}
      aria-label={`Add ${name} to your bag`}
      onClick={() => {
        const product = catalog.find((p) => p.id === productId)
        if (!product) return
        add(product.id, defaultSelections(product))
        showToast(product.name)
      }}
    >
      <PlusIcon size={16} />
      Add
    </button>
  )
}
