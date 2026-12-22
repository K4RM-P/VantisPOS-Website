// Build-time prices. Import this from .astro files and data files only, never from a React island.
import { PRICING_API } from '../config/site'
import { FALLBACK_PRICING, parsePricing, type Pricing } from '../lib/getvantis/pricing'

async function load(): Promise<Pricing> {
  try {
    const res = await fetch(PRICING_API, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const p = parsePricing(await res.json())
    if (!p) throw new Error('unexpected shape')
    console.log(`[pricing] Using prices from ${PRICING_API}`)
    return p
  } catch (e) {
    console.warn(`[pricing] ${PRICING_API} not usable (${(e as Error).message}). Using the fallback prices.`)
    return FALLBACK_PRICING
  }
}

export const pricing: Pricing = await load()

/** What both plans include. Each line is a feature that ships in Vantis today. */
export const included = [
  'Split payments at checkout',
  'Customer tabs with a full history',
  'McKesson catalogue import',
  'Prices that follow your costs',
  'Suggested reorders for McKesson and Kohl & Frisch',
  'Discounts, refunds and store credit',
  'Reports that match the till',
  'Customer display and cash drawer support',
  'Manager and cashier logins',
  'Automatic updates',
  'Guided setup built into Vantis',
  'Backups that are checked after saving',
  'Your own client portal',
  'Support from the team that builds Vantis',
]
