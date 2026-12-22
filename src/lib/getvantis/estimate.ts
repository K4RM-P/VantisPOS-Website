import { DEVICE_IDS, DEVICE_NAMES, taxOn, type DeviceId, type PlanId, type Pricing } from './pricing'
import { answered, check, type Status } from './compat'
import type { Form } from './state'

export interface LineItem { label: string; amountCents: number; note?: string }
export interface Estimate {
  lineItems: LineItem[]
  firstPaymentCents: number
  recurring: { plan: PlanId; amountCents: number; interval: 'year' | 'month' }
  /** Trials only: the first payment if they buy when the trial ends. */
  afterTrialCents?: number
}

/** Null for a device they need, or one whose questions are not finished. */
export const deviceStatus = (f: Form, d: DeviceId): Status | null => {
  const dev = f.devices[d]
  return dev.choice === 'have' && answered(d, dev.answers) ? check(d, dev.answers).status : null
}

const lower = (d: DeviceId) => DEVICE_NAMES[d].replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())

/** Whole cents throughout, one of each device. For a trial, the items are what they would pay after it ends. */
export function buildEstimate(f: Form, p: Pricing): Estimate {
  const annual = f.plan === 'annual'
  const planCents = annual ? p.annualCents : p.monthlyCents
  const items: LineItem[] = [{ label: annual ? 'Vantis annual plan, first year' : 'Vantis monthly plan, first month', amountCents: planCents }]
  for (const d of DEVICE_IDS) if (f.devices[d].choice === 'need') items.push({ label: DEVICE_NAMES[d], amountCents: p.equipment[d], note: 'Vantis equipment price' })
  for (const d of DEVICE_IDS) if (deviceStatus(f, d) === 'configure') items.push({ label: `Your ${lower(d)}`, amountCents: 0, note: 'Configured by Vantis, no charge' })
  const subtotal = items.reduce((s, l) => s + l.amountCents, 0)
  const tax = taxOn(subtotal, p.plusTax)
  if (tax) items.push({ label: 'HST (13%)', amountCents: tax })
  const total = subtotal + tax
  const trial = f.intent === 'trial'
  return {
    lineItems: items,
    firstPaymentCents: trial ? 0 : total,
    recurring: { plan: f.plan, amountCents: planCents, interval: annual ? 'year' : 'month' },
    ...(trial ? { afterTrialCents: total } : {}),
  }
}

/** The devices they own that will not work, so they need to replace them. */
export const blocked = (f: Form) => DEVICE_IDS.filter((d) => deviceStatus(f, d) === 'not_compatible')
