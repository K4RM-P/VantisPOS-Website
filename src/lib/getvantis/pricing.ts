/** Prices are integer cents, in CAD, and final: no tax is added. */
/** What Vantis sells, each on its own. */
export const EQUIPMENT_IDS = ['pos_terminal', 'receipt_printer', 'cash_drawer', 'barcode_scanner', 'payment_terminal'] as const
export type EquipmentId = (typeof EQUIPMENT_IDS)[number]
/** Every device in Get Vantis, in the order shown. The customer display is a second screen the pharmacy owns: the POS terminal comes with one. */
export const DEVICE_IDS = ['pos_terminal', 'customer_display', 'receipt_printer', 'cash_drawer', 'barcode_scanner', 'payment_terminal'] as const
export type DeviceId = (typeof DEVICE_IDS)[number]
export type PlanId = 'annual' | 'monthly'

/** Comes from the portal. Taken off once when every required item is on the order. */
export interface Discount { name: string; amountCents: number; requires: EquipmentId[]; note: string }

export interface Pricing {
  /** annualCents is one year paid up front. monthlyCents is one month. */
  annualCents: number
  monthlyCents: number
  equipment: Record<EquipmentId, number>
  /** Null when the portal offers no discount. */
  discount: Discount | null
  /** Always false: Vantis is not HST-registered. */
  plusTax: false
  shippingNote: string
  trialDays: number
}

export const DEVICE_NAMES: Record<DeviceId, string> = {
  pos_terminal: 'POS terminal',
  customer_display: 'Customer display',
  receipt_printer: 'Receipt printer',
  cash_drawer: 'Cash drawer',
  barcode_scanner: 'Barcode scanner',
  payment_terminal: 'Payment terminal',
}

/** A pharmacy that has its own "terminal" has a computer. */
export const nameOf = (d: DeviceId, choice = '') => (d === 'pos_terminal' && choice === 'have' ? 'Computer' : DEVICE_NAMES[d])
export const EQUIPMENT_DETAIL: Record<EquipmentId, string> = {
  pos_terminal: '15.6" touchscreen for the cashier, 11.6" customer display facing the counter, keyboard and mouse',
  receipt_printer: '80 mm thermal',
  cash_drawer: 'Opens through the receipt printer',
  barcode_scanner: 'Reads Rx label 2D codes',
  payment_terminal: 'Square Terminal',
}

export const FALLBACK_PRICING: Pricing = {
  annualCents: 72444,
  monthlyCents: 7449,
  equipment: { pos_terminal: 123900, receipt_printer: 16800, cash_drawer: 11700, barcode_scanner: 35000, payment_terminal: 51900 },
  discount: {
    name: 'Complete set discount (terminal, printer and cash drawer)', amountCents: 10000, requires: ['pos_terminal', 'receipt_printer', 'cash_drawer'],
    note: 'Buy the terminal, printer and cash drawer together and save $100.',
  },
  plusTax: false,
  shippingNote: 'Shipping within Ontario is included. We\'ll confirm delivery timing.',
  trialDays: 14,
}

export const money = (cents: number) => {
  const whole = cents % 100 === 0
  return `${cents < 0 ? '-' : ''}$${(Math.abs(cents) / 100).toLocaleString('en-CA', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`
}

export const annualPerMonth = (p: Pricing) => Math.round(p.annualCents / 12)
export const yearlySaving = (p: Pricing) => p.monthlyCents * 12 - p.annualCents
/** The discount, when these items earn it. */
export const discountFor = (p: Pricing, ids: readonly EquipmentId[]) => (p.discount?.requires.every((d) => ids.includes(d)) ? p.discount : null)
/** One of everything, with the discount taken off. */
export const equipmentTotal = (p: Pricing) => EQUIPMENT_IDS.reduce((s, d) => s + p.equipment[d], 0) - (discountFor(p, EQUIPMENT_IDS)?.amountCents ?? 0)
export const TAX_NOTE = 'Prices in CAD. No HST is added.'
/** The rule for everyone: equipment first, then free days, then the subscription. */
export const FIRST_PAYMENT_TEXT = 'Your first payment is only the equipment you order from us. If you already have everything, it is $0.'
/** The software price. Always shown near the first payment, so $0 never reads as free forever. */
export const softwareText = (p: Pricing) => `Then ${p.trialDays} days free. After that, ${money(annualPerMonth(p))}/month billed annually (${money(p.annualCents)}) or ${money(p.monthlyCents)}/month.`
export const FREE_DAYS_START = 'Your free days start when you first activate Vantis.'
/** The whole rule in one paragraph, for page copy. */
export const priceNote = (p: Pricing) => `${FIRST_PAYMENT_TEXT} ${softwareText(p)} ${FREE_DAYS_START}`
/** Shown in place of the free trial when they need our terminal. */
export const freeDaysText = (p: Pricing) => `You pay for your equipment first, then get ${p.trialDays} free days. They start when you first activate Vantis on your new terminal, and your subscription is due when they end.`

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

/** Null means no discount. Undefined means the answer could not be read. */
function parseDiscount(v: unknown): Discount | null | undefined {
  if (v === null) return null
  const { name, amountCents, requires, note } = obj(v)
  const c = cents(amountCents)
  if (!c || typeof name !== 'string' || typeof note !== 'string' || !Array.isArray(requires) || !requires.length) return undefined
  return requires.every((d) => EQUIPMENT_IDS.includes(d)) ? { name, amountCents: c, requires, note } : undefined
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
  const discount = parseDiscount(root.discount)
  if (discount === undefined) return null
  const ship = root.shippingNote ?? root.shipping_note ?? obj(root.shipping).note
  const trial = root.trialDays ?? root.trial_days ?? obj(root.trial).days
  return {
    annualCents, monthlyCents, equipment, discount, plusTax: false,
    shippingNote: typeof ship === 'string' ? ship.trim() : FALLBACK_PRICING.shippingNote,
    trialDays: typeof trial === 'number' && Number.isInteger(trial) && trial > 0 ? trial : FALLBACK_PRICING.trialDays,
  }
}
