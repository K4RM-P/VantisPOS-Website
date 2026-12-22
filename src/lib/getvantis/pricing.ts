/** Prices are integer cents, in CAD, and final: no tax is added. */
/** What Vantis sells. */
export const EQUIPMENT_IDS = ['pos_set', 'barcode_scanner', 'payment_terminal'] as const
export type EquipmentId = (typeof EQUIPMENT_IDS)[number]
/** Every device in Get Vantis, in the order shown. The four after pos_set are parts a pharmacy may already own. They are not sold one by one. */
export const DEVICE_IDS = ['pos_set', 'pos_computer', 'customer_display', 'receipt_printer', 'cash_drawer', 'barcode_scanner', 'payment_terminal'] as const
export type DeviceId = (typeof DEVICE_IDS)[number]
export type PlanId = 'annual' | 'monthly'

export interface Pricing {
  /** annualCents is one year paid up front. monthlyCents is one month. */
  annualCents: number
  monthlyCents: number
  equipment: Record<EquipmentId, number>
  /** Always false: Vantis is not HST-registered. */
  plusTax: false
  shippingNote: string
  trialDays: number
}

export const DEVICE_NAMES: Record<DeviceId, string> = {
  pos_set: 'POS set',
  pos_computer: 'POS computer',
  customer_display: 'Customer display',
  receipt_printer: 'Receipt printer',
  cash_drawer: 'Cash drawer',
  barcode_scanner: 'Barcode scanner',
  payment_terminal: 'Payment terminal',
}

export const FALLBACK_PRICING: Pricing = {
  annualCents: 72444,
  monthlyCents: 7449,
  equipment: { pos_set: 137400, barcode_scanner: 35000, payment_terminal: 51900 },
  plusTax: false,
  shippingNote: 'Shipping within Ontario is included. We\'ll confirm delivery timing.',
  trialDays: 14,
}

export const money = (cents: number) => {
  const whole = cents % 100 === 0
  return `$${(cents / 100).toLocaleString('en-CA', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`
}

export const annualPerMonth = (p: Pricing) => Math.round(p.annualCents / 12)
export const yearlySaving = (p: Pricing) => p.monthlyCents * 12 - p.annualCents
export const equipmentTotal = (p: Pricing) => EQUIPMENT_IDS.reduce((s, d) => s + p.equipment[d], 0)
export const TAX_NOTE = 'Prices in CAD. No HST is added.'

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
  const equipment = {} as Record<EquipmentId, number>
  for (const d of EQUIPMENT_IDS) {
    const c = amount(entry(root.equipment, d))
    if (!c) return null
    equipment[d] = c
  }
  const ship = root.shippingNote ?? root.shipping_note ?? obj(root.shipping).note
  const trial = root.trialDays ?? root.trial_days ?? obj(root.trial).days
  return {
    annualCents, monthlyCents, equipment, plusTax: false,
    shippingNote: typeof ship === 'string' ? ship.trim() : FALLBACK_PRICING.shippingNote,
    trialDays: typeof trial === 'number' && Number.isInteger(trial) && trial > 0 ? trial : FALLBACK_PRICING.trialDays,
  }
}
