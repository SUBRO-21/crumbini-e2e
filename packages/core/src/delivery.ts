import type { Courier, DeliveryArea, PricingSettings, StoreSettings } from './types'

/** Porter is offered for these pincodes. Add outer areas here if the kitchen covers them. */
const BENGALURU_PINCODE = /^560\d{3}$/

export function deliveryArea(pincode: string): DeliveryArea {
  return BENGALURU_PINCODE.test(pincode.trim()) ? 'local' : 'outstation'
}

export const COURIER_LABELS: Record<Courier, string> = { porter: 'Porter', india_post: 'India Post' }

/** Porter works only inside Bengaluru; India Post works everywhere. */
export function couriersFor(area: DeliveryArea): Courier[] {
  return area === 'local' ? ['porter', 'india_post'] : ['india_post']
}

/** The delivery fee depends on the address, because the courier is chosen later. */
export function pricingFor(settings: StoreSettings, area: DeliveryArea): PricingSettings {
  const delivery = area === 'local' ? settings : settings.outstation
  return {
    deliveryFee: delivery.deliveryFee,
    freeDeliveryAbove: delivery.freeDeliveryAbove,
    taxPercent: settings.taxPercent,
  }
}
