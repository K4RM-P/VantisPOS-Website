import { DEVICE_IDS, EQUIPMENT_IDS, type DeviceId, type EquipmentId, type PlanId } from './pricing'
import type { Answers, OwnedId } from './compat'
import { QUESTIONS } from './compat'

export type Intent = 'buy' | 'trial'
export interface Device { choice: '' | 'have' | 'need' | 'none'; answers: Answers; makeModel: string; details: string }
export interface Address { street: string; unit: string; city: string; province: string; postalCode: string }
export interface Form {
  intent: '' | Intent
  plan: PlanId
  devices: Record<DeviceId, Device>
  /** 3 means 3 or more. */
  registers: '' | '1' | '2' | '3'
  pharmacy: Address & { legalName: string; pharmacyName: string; banner: string; phone: string }
  contact: { ownerName: string; email: string; role: string; bestTimeToReach: string }
  setup: { dispensingSystem: string; currentPos: string; preferredGoLive: string; shippingSameAsPharmacy: boolean; shippingAddress: Address; notes: string }
  wantsCall: boolean
  callTopic: string
  consent: boolean
}

export const STORAGE_KEY = 'vantis-get-v1'
export const LAST_STEP = 5

const address = (): Address => ({ street: '', unit: '', city: '', province: 'ON', postalCode: '' })
export const emptyForm = (): Form => ({
  intent: '',
  plan: 'annual',
  devices: Object.fromEntries(DEVICE_IDS.map((d) => [d, { choice: '', answers: {}, makeModel: '', details: '' }])) as unknown as Form['devices'],
  registers: '',
  pharmacy: { legalName: '', pharmacyName: '', banner: '', ...address(), phone: '' },
  contact: { ownerName: '', email: '', role: '', bestTimeToReach: '' },
  setup: { dispensingSystem: '', currentPos: '', preferredGoLive: '', shippingSameAsPharmacy: true, shippingAddress: address(), notes: '' },
  wantsCall: false,
  callTopic: 'demo',
  consent: false,
})

/** The parts of the POS set a pharmacy cannot do without. The customer display is optional. The portal applies the same rules. */
export const SET_PARTS = ['pos_computer', 'receipt_printer', 'cash_drawer'] as const
const isPart = (d: DeviceId) => d === 'customer_display' || (SET_PARTS as readonly string[]).includes(d)

/** The cards that apply: the parts are asked about only when they use their own. */
export const shown = (f: Form) => DEVICE_IDS.filter((d) => !isPart(d) || f.devices.pos_set.choice === 'have')
/** The parts they said they do not have. */
export const missingParts = (f: Form) => (f.devices.pos_set.choice === 'have' ? SET_PARTS.filter((d) => f.devices[d].choice === 'need') : [])
/** What goes on the order. Parts come only as a set, so missing any of them orders one full set. */
export const ordered = (f: Form): EquipmentId[] => EQUIPMENT_IDS.filter((d) => f.devices[d].choice === 'need' || (d === 'pos_set' && missingParts(f).length > 0))
/** They have some of the parts and need others, so we talk it through before they pay. */
export const partialSet = (f: Form) => { const n = missingParts(f).length; return n > 0 && n < SET_PARTS.length }
/** The devices they own that apply, without the set itself. */
export const owned = (f: Form) => shown(f).filter((d): d is OwnedId => d !== 'pos_set' && f.devices[d].choice === 'have')

/** Sets the intent. A trial starts with "I have one" on every card that has not been answered, except the optional customer display. */
export function withIntent(f: Form, intent: Intent): Form {
  if (intent !== 'trial') return { ...f, intent }
  const devices = Object.fromEntries(DEVICE_IDS.map((d) => [d, { ...f.devices[d], choice: f.devices[d].choice || (d === 'customer_display' ? '' : 'have') }])) as Form['devices']
  return { ...f, intent, devices }
}

/** Copies saved values over the empty form, keeping only known keys of the right type. */
function merge<T>(base: T, saved: unknown): T {
  if (!saved || typeof saved !== 'object') return base
  const out = { ...base } as Record<string, unknown>
  for (const [k, v] of Object.entries(base as Record<string, unknown>)) {
    const s = (saved as Record<string, unknown>)[k]
    if (v && typeof v === 'object') out[k] = merge(v, s)
    else if (typeof s === typeof v) out[k] = s
  }
  return out as T
}

const oneOf = <T extends string>(v: string, allowed: readonly T[], or: T): T => (allowed.includes(v as T) ? (v as T) : or)

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const store = (): Store | undefined => { try { return globalThis.localStorage } catch { return undefined } }

export function save(form: Form, step: number, s = store()) {
  try { s?.setItem(STORAGE_KEY, JSON.stringify({ form, step })) } catch { /* private mode or full: carry on without saving */ }
}
export function clear(s = store()) {
  try { s?.removeItem(STORAGE_KEY) } catch { /* nothing to do */ }
}
export function load(s = store()): { form: Form; step: number } | null {
  try {
    const raw = s?.getItem(STORAGE_KEY)
    if (!raw) return null
    const j = JSON.parse(raw)
    if (!j || typeof j !== 'object' || !j.form) return null
    const form = merge(emptyForm(), j.form)
    form.intent = oneOf(form.intent, ['', 'buy', 'trial'], '')
    form.plan = oneOf(form.plan, ['annual', 'monthly'], 'annual')
    form.registers = oneOf(form.registers, ['', '1', '2', '3'], '')
    for (const d of DEVICE_IDS) {
      const dev = form.devices[d]
      dev.choice = oneOf(dev.choice, d === 'customer_display' ? ['', 'have', 'none'] : ['', 'have', 'need'], '')
      if (d === 'pos_set') continue
      const saved = (j.form.devices?.[d]?.answers ?? {}) as Answers
      dev.answers = Object.fromEntries(QUESTIONS[d].filter((q) => q.options.some((o) => o.v === saved[q.id])).map((q) => [q.id, saved[q.id]]))
    }
    const step = Number.isInteger(j.step) ? Math.min(LAST_STEP, Math.max(0, j.step)) : 0
    // Saved before the POS set: ask about the equipment again.
    return { form, step: !form.intent ? 0 : form.devices.pos_set.choice ? step : Math.min(1, step) }
  } catch { return null }
}
