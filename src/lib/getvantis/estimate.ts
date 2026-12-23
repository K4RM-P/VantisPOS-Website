import { DEVICE_NAMES, discountFor, EQUIPMENT_DETAIL, EQUIPMENT_IDS, nameOf, type DeviceId, type PlanId, type Pricing } from './pricing'
import { answered, check, type Status } from './compat'
import { ordered, owned, type Form } from './state'

export interface LineItem { label: string; amountCents: number; note?: string }
export interface Estimate {
  /** Equipment and its discount only. The subscription is never a line here. */
  lineItems: LineItem[]
  firstPaymentCents: number
  /** Due when the free days end. */
  recurring: { plan: PlanId; amountCents: number; interval: 'year' | 'month' }
}

/** Null for a device they need, or one whose questions are not finished. */
export const deviceStatus = (f: Form, d: DeviceId): Status | null => {
  const dev = f.devices[d]
  return dev.choice === 'have' && answered(d, dev.answers) ? check(d, dev.answers).status : null
}

const lower = (d: DeviceId) => nameOf(d, 'have').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())

/** Whole cents throughout, one of each device. The first payment is equipment only, whatever the plan or path. */
export function buildEstimate(f: Form, p: Pricing): Estimate {
  const annual = f.plan === 'annual'
  const items: LineItem[] = ordered(f).map((d) => ({ label: DEVICE_NAMES[d], amountCents: p.equipment[d], note: EQUIPMENT_DETAIL[d] }))
  const discount = discountFor(p, ordered(f))
  if (discount) items.push({ label: discount.name, amountCents: -discount.amountCents })
  for (const d of owned(f)) if (deviceStatus(f, d) === 'configure') items.push({ label: `Your ${lower(d)}`, amountCents: 0, note: 'Configured by Vantis, no charge' })
  return {
    lineItems: items,
    firstPaymentCents: items.reduce((s, l) => s + l.amountCents, 0),
    recurring: { plan: f.plan, amountCents: annual ? p.annualCents : p.monthlyCents, interval: annual ? 'year' : 'month' },
  }
}

/** The devices they own that will not work, so they need to replace them. */
export const blocked = (f: Form) => owned(f).filter((d) => deviceStatus(f, d) === 'not_compatible')
/** They own every item we sell, and all of it can be used. False until every question is answered. */
export const hasEverything = (f: Form) => EQUIPMENT_IDS.every((d) => { const s = deviceStatus(f, d); return s !== null && s !== 'not_compatible' })
export const HAS_EVERYTHING = 'You already have everything you need.'
