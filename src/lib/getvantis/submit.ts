import { SIGNUP_API, SUPPORT_EMAIL } from '../../config/site'
import { DEVICE_NAMES, money, FREE_DAYS_START, nameOf, softwareText, TAX_NOTE, type Pricing } from './pricing'
import { answered, check, questionsFor, STATUS_LABEL } from './compat'
import { buildEstimate, HAS_EVERYTHING, hasEverything, type Estimate, type LineItem } from './estimate'
import { badComputer, onTrial, shown, type Address, type Form } from './state'

export const PROVINCES = [['ON', 'Ontario'], ['AB', 'Alberta'], ['BC', 'British Columbia'], ['MB', 'Manitoba'], ['NB', 'New Brunswick'], ['NL', 'Newfoundland and Labrador'], ['NS', 'Nova Scotia'], ['NT', 'Northwest Territories'], ['NU', 'Nunavut'], ['PE', 'Prince Edward Island'], ['QC', 'Quebec'], ['SK', 'Saskatchewan'], ['YT', 'Yukon']] as const

const POSTAL = /^([ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z])[ -]?(\d[ABCEGHJ-NPRSTV-Z]\d)$/
/** "l3r 5b4" becomes "L3R 5B4". Null when it is not a Canadian postal code. */
export const formatPostal = (v: string) => { const m = POSTAL.exec(v.trim().toUpperCase()); return m ? `${m[1]} ${m[2]}` : null }
export const validPhone = (v: string) => /^1?[2-9]\d{9}$/.test(v.replace(/\D/g, ''))
export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export type Errors = Record<string, string>
const need = (e: Errors, k: string, v: string, msg: string) => { if (!v.trim()) e[k] = msg }
const addressErrors = (e: Errors, prefix: string, a: Address) => {
  need(e, `${prefix}.street`, a.street, 'Enter the street address.')
  need(e, `${prefix}.city`, a.city, 'Enter the city.')
  if (!formatPostal(a.postalCode)) e[`${prefix}.postalCode`] = 'Enter a Canadian postal code, like L3R 5B4.'
}

/** Errors for one step, keyed by field path. Empty means the step is complete. */
export function validate(step: number, f: Form): Errors {
  const e: Errors = {}
  if (step === 0 && !f.intent) e.intent = 'Choose one to continue.'
  if (step === 1) {
    for (const d of shown(f)) {
      const dev = f.devices[d]
      if (!dev.choice) { if (d !== 'customer_display') e[`devices.${d}.choice`] = `${DEVICE_NAMES[d]}: tell us if you have one or need one.` }
      else if (dev.choice === 'have' && !(d === 'pos_terminal' && badComputer(f))) for (const q of questionsFor(d, dev.answers)) if (!dev.answers[q.id]) e[`devices.${d}.${q.id}`] = `${nameOf(d, dev.choice)}: ${q.label} "Not sure" is fine.`
    }
    if (!f.registers) e.registers = 'Choose how many registers you have.'
  }
  if (step === 4) {
    need(e, 'pharmacy.legalName', f.pharmacy.legalName, 'Enter the legal business name.')
    need(e, 'pharmacy.pharmacyName', f.pharmacy.pharmacyName, 'Enter the pharmacy name.')
    need(e, 'pharmacy.banner', f.pharmacy.banner, 'Choose a banner.')
    addressErrors(e, 'pharmacy', f.pharmacy)
    if (!validPhone(f.pharmacy.phone)) e['pharmacy.phone'] = 'Enter a 10-digit phone number.'
    need(e, 'contact.ownerName', f.contact.ownerName, 'Enter the owner\'s name.')
    if (!validEmail(f.contact.email)) e['contact.email'] = 'Enter an email address, like name@pharmacy.ca.'
    need(e, 'setup.dispensingSystem', f.setup.dispensingSystem, 'Choose your dispensing system.')
    if (!f.setup.shippingSameAsPharmacy) addressErrors(e, 'setup.shippingAddress', f.setup.shippingAddress)
    if (!f.consent) e.consent = 'Tick the box so we can contact you about your request.'
  }
  return e
}

const tidyAddress = (a: Address): Address => ({ street: a.street.trim(), unit: a.unit.trim(), city: a.city.trim(), province: a.province, postalCode: formatPostal(a.postalCode) ?? a.postalCode.trim() })

/** The body for POST /api/signup-requests. */
export function buildPayload(f: Form, honeypot = '', turnstileToken = '') {
  const t = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])) as T
  return {
    intent: onTrial(f) ? 'trial' : 'buy',
    plan: f.plan,
    devices: Object.fromEntries(shown(f).map((d) => {
      const dev = f.devices[d]
      if (dev.choice !== 'have') return [d, { choice: d === 'customer_display' ? 'none' : 'need', answers: {}, makeModel: '', details: '' }]
      return [d, { choice: 'have', answers: Object.fromEntries(questionsFor(d, dev.answers).map((q) => [q.id, dev.answers[q.id] || 'unsure'])), makeModel: dev.makeModel.trim(), details: dev.details.trim() }]
    })),
    registers: Number(f.registers) || 1,
    pharmacy: { ...t(f.pharmacy), ...tidyAddress(f.pharmacy) },
    contact: t(f.contact),
    setup: { ...t(f.setup), shippingAddress: tidyAddress(f.setup.shippingSameAsPharmacy ? f.pharmacy : f.setup.shippingAddress) },
    wantsCall: f.wantsCall,
    callTopic: f.wantsCall ? f.callTopic : '',
    consent: f.consent,
    company_website: honeypot,
    ...(turnstileToken ? { turnstileToken } : {}),
  }
}

export interface Success { reference: string; estimate: Estimate; needsReview: boolean; trialLink?: string }

const cents = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0

/** Older portal versions add the subscription to the first payment. That line is never shown as part of it. */
const isSubscription = (l: any) => l?.kind === 'subscription' || /subscription|\b(annual|monthly) plan\b/i.test(`${l?.key ?? ''} ${l?.name ?? l?.label ?? ''}`)

/** Uses the portal's equipment lines (a discount line is negative) when they add up to its total, and ours when they do not. */
export function readResponse(j: any, f: Form, p: Pricing): Success | null {
  if (!j || typeof j.reference !== 'string' || !j.reference) return null
  const estimate = buildEstimate(f, p)
  const raw: any[] | null = Array.isArray(j.estimate?.lineItems) ? j.estimate.lineItems : null
  const all = (raw ?? []).map((l) => ({ label: l?.name ?? l?.label, amountCents: l?.totalCents ?? l?.amountCents, software: isSubscription(l) }))
  const sum = (ls: { amountCents: number }[]) => ls.reduce((s, l) => s + l.amountCents, 0)
  const theirs: LineItem[] = all.filter((l) => !l.software).map(({ label, amountCents }) => ({ label, amountCents }))
  const readable = raw !== null && all.every((l) => typeof l.label === 'string' && Number.isInteger(l.amountCents))
  // A total that is more than its lines could hide the subscription, so it is not used.
  if (readable && sum(all) === j.estimate.firstPaymentCents && cents(sum(theirs))) {
    const free = estimate.lineItems.filter((l) => l.amountCents === 0 && !theirs.some((t) => t.amountCents === 0))
    estimate.lineItems = [...theirs, ...free]
    estimate.firstPaymentCents = sum(theirs)
  }
  if (cents(j.estimate?.recurring?.amountCents)) estimate.recurring.amountCents = j.estimate.recurring.amountCents
  const trialLink = typeof j.trialLink === 'string' && /^https:\/\//.test(j.trialLink) ? j.trialLink : undefined
  return { reference: j.reference, estimate, needsReview: j.needsReview === true, trialLink }
}

/** Throws on any failure, so the caller can offer email instead. */
export async function send(f: Form, p: Pricing, honeypot: string, turnstileToken: string): Promise<Success> {
  const res = await fetch(SIGNUP_API, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(buildPayload(f, honeypot, turnstileToken)), signal: AbortSignal.timeout(25000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const out = readResponse(await res.json(), f, p)
  if (!out) throw new Error('No reference in the answer')
  return out
}

const oneLine = (a: Address) => `${a.unit.trim() ? `${a.unit.trim()}-` : ''}${a.street.trim()}, ${a.city.trim()}, ${a.province} ${formatPostal(a.postalCode) ?? a.postalCode.trim()}`

/** A readable summary of everything they entered. Used on the review step's email fallback. */
export function summary(f: Form, p: Pricing): string {
  const est = buildEstimate(f, p)
  const L: string[] = []
  const add = (k: string, v: string) => { if (v.trim()) L.push(`${k}: ${v.trim()}`) }
  const head = (h: string) => L.push('', h.toUpperCase())
  L.push(onTrial(f) ? `Request: ${p.trialDays}-day free trial` : 'Request: Buy Vantis')
  L.push(`Plan: ${f.plan === 'annual' ? `Annual, ${money(p.annualCents)} a year` : `Monthly, ${money(p.monthlyCents)} a month`}`)
  add('Registers', f.registers === '3' ? '3 or more' : f.registers)
  head('Equipment')
  for (const d of shown(f)) {
    const dev = f.devices[d]
    if (d === 'customer_display' && dev.choice !== 'have') { L.push('Customer display: No second screen'); continue }
    if (dev.choice !== 'have') { L.push(`${DEVICE_NAMES[d]}: I need one`); continue }
    const bits = questionsFor(d, dev.answers).map((q) => q.options.find((o) => o.v === dev.answers[q.id])?.l).filter(Boolean)
    L.push(`${nameOf(d, 'have')}: I have one${dev.makeModel.trim() ? ` (${dev.makeModel.trim()})` : ''}. ${bits.join(', ')}${answered(d, dev.answers) ? `. ${STATUS_LABEL[check(d, dev.answers).status]}` : ''}`)
    if (d === 'pos_terminal' && badComputer(f)) L.push('POS terminal: added to the order')
    add('  Also', dev.details)
  }
  head('Estimate')
  for (const l of est.lineItems) L.push(`${l.label}: ${money(l.amountCents)}`)
  L.push(`First payment (equipment only): ${money(est.firstPaymentCents)}`)
  if (hasEverything(f)) L.push(HAS_EVERYTHING)
  L.push('', 'VANTIS SOFTWARE', `${softwareText(p)} ${FREE_DAYS_START}`, TAX_NOTE)
  head('Pharmacy')
  add('Legal name', f.pharmacy.legalName); add('Pharmacy', f.pharmacy.pharmacyName); add('Banner', f.pharmacy.banner)
  L.push(`Address: ${oneLine(f.pharmacy)}`); add('Phone', f.pharmacy.phone)
  head('Contact')
  add('Owner', f.contact.ownerName); add('Email', f.contact.email); add('Role', f.contact.role); add('Best time to reach', f.contact.bestTimeToReach)
  head('Setup')
  add('Dispensing system', f.setup.dispensingSystem); add('Current POS', f.setup.currentPos); add('Preferred go-live', f.setup.preferredGoLive)
  L.push(`Shipping: ${f.setup.shippingSameAsPharmacy ? 'Same as pharmacy' : oneLine(f.setup.shippingAddress)}`)
  add('Notes', f.setup.notes)
  L.push(`Would like a call: ${f.wantsCall ? `Yes, about ${f.callTopic}` : 'No'}`)
  L.push(`Agreed to be contacted: ${f.consent ? 'Yes' : 'No'}`)
  return L.join('\n')
}

export const mailto = (f: Form, p: Pricing) =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Vantis request: ${f.pharmacy.pharmacyName.trim() || 'new pharmacy'}`)}&body=${encodeURIComponent(summary(f, p).replace(/\n/g, '\r\n'))}`
