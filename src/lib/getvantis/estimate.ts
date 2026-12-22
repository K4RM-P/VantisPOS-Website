import { DEVICE_NAMES, discountFor, EQUIPMENT_DETAIL, nameOf, type DeviceId, type PlanId, type Pricing } from './pricing'
import { answered, check, type Status } from './compat'
import { needsTerminal, onTrial, ordered, owned, type Form } from './state'

export interface LineItem { label: string; amountCents: number; note?: string }
export interface Estimate {
  lineItems: LineItem[]
  firstPaymentCents: number
  recurring: { plan: PlanId; amountCents: number; interval: 'year' | 'month' }
  /** Trials only: the first payment if they buy when the trial ends. */
  afterTrialCents?: number
  /** The first payment is equipment only. The subscription comes after the free days. */
  equipmentFirst: boolean
}

/** Null for a device they need, or one whose questions are not finished. */
export const deviceStatus = (f: Form, d: DeviceId): Status | null => {
  const dev = f.devices[d]
  return dev.choice === 'have' && answered(d, dev.answers) ? check(d, dev.answers).status : null
}

const lower = (d: DeviceId) => nameOf(d, 'have').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())

/** Whole cents throughout, one of each device. For a trial, the items are what they would pay after it ends. */
export function buildEstimate(f: Form, p: Pricing): Estimate {
  const annual = f.plan === 'annual'
  const planCents = annual ? p.annualCents : p.monthlyCents
  const equipmentFirst = needsTerminal(f)
  const items: LineItem[] = equipmentFirst ? [] : [{ label: annual ? 'Vantis annual plan, first year' : 'Vantis monthly plan, first month', amountCents: planCents }]
  for (const d of ordered(f)) items.push({ label: DEVICE_NAMES[d], amountCents: p.equipment[d], note: EQUIPMENT_DETAIL[d] })
  const discount = discountFor(p, ordered(f))
  if (discount) items.push({ label: discount.name, amountCents: -discount.amountCents })
  for (const d of owned(f)) if (deviceStatus(f, d) === 'configure') items.push({ label: `Your ${lower(d)}`, amountCents: 0, note: 'Configured by Vantis, no charge' })
  const total = items.reduce((s, l) => s + l.amountCents, 0)
  const trial = onTrial(f)
  return {
    lineItems: items,
    firstPaymentCents: trial ? 0 : total,
    recurring: { plan: f.plan, amountCents: planCents, interval: annual ? 'year' : 'month' },
    equipmentFirst,
    ...(trial ? { afterTrialCents: total } : {}),
  }
}

/** The devices they own that will not work, so they need to replace them. */
export const blocked = (f: Form) => owned(f).filter((d) => deviceStatus(f, d) === 'not_compatible')
