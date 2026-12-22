/** Prices are integer cents, in CAD. */
export const DEVICE_IDS = ['pos_computer', 'receipt_printer', 'barcode_scanner', 'cash_drawer', 'payment_terminal'] as const
export type DeviceId = (typeof DEVICE_IDS)[number]
export type PlanId = 'annual' | 'monthly'

export interface Pricing {
  /** annualCents is one year paid up front. monthlyCents is one month. */
  annualCents: number
  monthlyCents: number
  equipment: Record<DeviceId, number>
  plusTax: boolean
  shippingNote: string
  trialDays: number
}

export const DEVICE_NAMES: Record<DeviceId, string> = {
  pos_computer: 'POS computer',
  receipt_printer: 'Receipt printer',
  barcode_scanner: 'Barcode scanner',
  cash_drawer: 'Cash drawer',
  payment_terminal: 'Payment terminal',
}

export const FALLBACK_PRICING: Pricing = {
  annualCents: 60000,
  monthlyCents: 7000,
  equipment: { pos_computer: 138300, receipt_printer: 52400, barcode_scanner: 31000, cash_drawer: 23600, payment_terminal: 45900 },
  plusTax: false,
  shippingNote: 'Shipping within Ontario is included. We\'ll confirm delivery timing.',
  trialDays: 14,
}

export const money = (cents: number) => {
  const whole = cents % 100 === 0
  return `$${(cents / 100).toLocaleString('en-CA', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`
}

const HST_BPS = 1300
export const taxOn = (cents: number, on: boolean) => (on ? Math.round((cents * HST_BPS) / 10_000) : 0)

export const annualPerMonth = (p: Pricing) => Math.round(p.annualCents / 12)
export const yearlySaving = (p: Pricing) => p.monthlyCents * 12 - p.annualCents
export const equipmentTotal = (p: Pricing) => DEVICE_IDS.reduce((s, d) => s + p.equipment[d], 0)
export const taxNote = (p: Pricing) => `Prices in CAD${p.plusTax ? ', plus HST' : ''}.`

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {})
const cents = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : undefined)
/** Finds an entry in { id: entry } or [{ id, ... }]. A bare number counts as cents. */
const entry = (src: unknown, id: string): Obj => {
  const hit = Array.isArray(src)
    ? src.find((x) => ['id', 'key', 'slug', 'plan', 'device'].some((k) => obj(x)[k] === id))
    : obj(src)[id]
  return typeof hit === 'number' ? { amountCents: hit } : obj(hit)
}
const amount = (e: Obj, ...extra: string[]) => {
  for (const k of [...extra, 'amountCents', 'priceCents', 'cents', 'price_cents', 'amount_cents']) {
    const c = cents(e[k])
    if (c) return c
  }
  return undefined
}

/** Reads the portal's /api/pricing answer. Returns null when any price is missing, so half-read prices are never shown. */
export function parsePricing(json: unknown): Pricing | null {
  const root = obj(obj(json).pricing ?? json)
  const annualCents = amount(entry(root.plans, 'annual'), 'firstPaymentCents', 'yearlyCents', 'annualCents')
  const monthlyCents = amount(entry(root.plans, 'monthly'), 'firstPaymentCents', 'monthlyCents')
  if (!annualCents || !monthlyCents) return null
  // Guard: an annual price at or below one month means the field held a per-month figure.
  if (annualCents <= monthlyCents) return null
  const equipment = {} as Record<DeviceId, number>
  for (const d of DEVICE_IDS) {
    const c = amount(entry(root.equipment, d))
    if (!c) return null
    equipment[d] = c
  }
  const tax = root.taxMode ?? root.tax_mode ?? root.tax
  const mode = typeof tax === 'object' ? (obj(tax).mode ?? obj(tax).enabled) : tax
  const plusTax = mode === true || (typeof mode === 'string' && !['', 'none', 'off', 'no', 'false', 'exempt', 'disabled', 'not_registered'].includes(mode.toLowerCase()))
  const ship = root.shippingNote ?? root.shipping_note ?? obj(root.shipping).note
  const trial = root.trialDays ?? root.trial_days ?? obj(root.trial).days
  return {
    annualCents, monthlyCents, equipment, plusTax,
    shippingNote: typeof ship === 'string' ? ship.trim() : FALLBACK_PRICING.shippingNote,
    trialDays: typeof trial === 'number' && Number.isInteger(trial) && trial > 0 ? trial : FALLBACK_PRICING.trialDays,
  }
}
