import { describe, expect, it } from 'vitest'
import { check, QUESTIONS, answered } from '../../src/lib/getvantis/compat'
import { FALLBACK_PRICING as P, DEVICE_IDS, equipmentTotal, money, parsePricing, taxOn, yearlySaving, type DeviceId } from '../../src/lib/getvantis/pricing'
import { filled } from './fixture'
import { emptyForm, load, save, clear, STORAGE_KEY, withIntent } from '../../src/lib/getvantis/state'
import { buildEstimate } from '../../src/lib/getvantis/estimate'
import { buildPayload, formatPostal, mailto, readResponse, validate } from '../../src/lib/getvantis/submit'

const s = (d: DeviceId, a: Record<string, string>) => check(d, a).status
const good = { os: 'windows_11', ram: '8_or_more', storage: 'ssd', age: 'under_6' }
const printer = { brand: 'epson_tm', type: 'thermal_80mm', connection: 'usb' }

describe('compatibility', () => {
  it('computer', () => {
    expect(s('pos_computer', good)).toBe('compatible')
    for (const bad of [{ os: 'mac' }, { os: 'chromebook' }, { os: 'windows_7' }, { os: 'windows_8' }, { ram: 'under_8' }, { storage: 'hdd' }]) expect(s('pos_computer', { ...good, ...bad })).toBe('not_compatible')
    for (const q of [{ os: 'windows_10_32bit' }, { age: '6_or_more' }, { ram: 'unsure' }]) expect(s('pos_computer', { ...good, ...q })).toBe('configure')
  })
  it('printer', () => {
    expect(s('receipt_printer', printer)).toBe('compatible')
    for (const type of ['thermal_58mm', 'inkjet', 'laser']) expect(s('receipt_printer', { ...printer, type })).toBe('not_compatible')
    for (const q of [{ brand: 'star_tsp100' }, { brand: 'other' }, { connection: 'bluetooth' }, { type: 'unsure' }]) expect(s('receipt_printer', { ...printer, ...q })).toBe('configure')
  })
  it('scanner, drawer and terminal', () => {
    expect(s('barcode_scanner', { connection: 'usb', type: '2d' })).toBe('compatible')
    expect(s('barcode_scanner', { connection: 'usb', type: '1d', rx_labels_2d: 'no' })).toBe('compatible')
    expect(s('barcode_scanner', { connection: 'usb', type: '1d', rx_labels_2d: 'yes' })).toBe('configure')
    expect(s('barcode_scanner', { connection: 'bluetooth', type: '2d' })).toBe('configure')
    expect(s('cash_drawer', { connection: 'printer_cable' })).toBe('compatible')
    expect(s('cash_drawer', { connection: 'usb' })).toBe('configure')
    for (const o of QUESTIONS.payment_terminal[0].options) expect(s('payment_terminal', { provider: o.v })).toBe('compatible')
  })
  it('asks about Rx labels only for a 1D scanner', () => {
    expect(answered('barcode_scanner', { connection: 'usb', type: '2d' })).toBe(true)
    expect(answered('barcode_scanner', { connection: 'usb', type: '1d' })).toBe(false)
  })
})

describe('prices and estimate', () => {
  it('adds up in whole cents', () => {
    expect(yearlySaving(P)).toBe(16944)
    expect(equipmentTotal(P)).toBe(291200)
    const a = buildEstimate(filled(), P)
    expect(a.firstPaymentCents).toBe(363644)
    expect(a.recurring).toEqual({ plan: 'annual', amountCents: 72444, interval: 'year' })
    const m = buildEstimate(filled({ plan: 'monthly' }), P)
    expect(m.firstPaymentCents).toBe(298649)
    expect(m.recurring).toEqual({ plan: 'monthly', amountCents: 7449, interval: 'month' })
  })
  it('a trial costs nothing now and shows what comes after', () => {
    const f = withIntent({ ...emptyForm(), plan: 'monthly' }, 'trial')
    expect(DEVICE_IDS.every((d) => f.devices[d].choice === 'have')).toBe(true)
    const e = buildEstimate(f, P)
    expect(e.firstPaymentCents).toBe(0)
    expect(e.afterTrialCents).toBe(7449)
  })
  it('lists a device to configure at $0 and leaves one that works off', () => {
    const f = filled()
    f.devices.pos_computer = { choice: 'have', answers: good, makeModel: '', details: '' }
    f.devices.receipt_printer = { choice: 'have', answers: { ...printer, brand: 'other' }, makeModel: 'X', details: '' }
    const e = buildEstimate(f, P)
    expect(e.lineItems.find((l) => l.label === 'Your receipt printer')).toEqual({ label: 'Your receipt printer', amountCents: 0, note: 'Configured by Vantis, no charge' })
    expect(e.lineItems.some((l) => /computer/.test(l.label))).toBe(false)
    expect(e.firstPaymentCents).toBe(72444 + 31000 + 23600 + 45900)
  })
  it('adds HST when it is on, rounded once', () => {
    expect(taxOn(363644, true)).toBe(47274)
    const e = buildEstimate(filled(), { ...P, plusTax: true })
    expect(e.firstPaymentCents).toBe(363644 + 47274)
    expect(e.lineItems.reduce((n, l) => n + l.amountCents, 0)).toBe(e.firstPaymentCents)
  })
  it('formats money', () => { expect(money(291200)).toBe('$2,912'); expect(money(72444)).toBe('$724.44'); expect(money(363644)).toBe('$3,636.44') })
  it('reads the API and refuses half an answer', () => {
    const equipment = Object.fromEntries(DEVICE_IDS.map((d) => [d, { name: d, priceCents: 1000 }]))
    const plans = { annual: { perMonthCents: 6037, amountCents: 72444 }, monthly: { perMonthCents: 7449, amountCents: 7449 } }
    const api = { plans, equipment, tax: { enabled: true, rate: 0.13 }, shippingNote: 'Ships from Ontario.', trialDays: 21 }
    expect(parsePricing(api)).toMatchObject({ annualCents: 72444, monthlyCents: 7449, plusTax: true, shippingNote: 'Ships from Ontario.', trialDays: 21 })
    expect(parsePricing({ ...api, tax: { enabled: false } })?.plusTax).toBe(false)
    expect(parsePricing({ ...api, plans: Object.entries(plans).map(([id, v]) => ({ id, ...v })) })?.annualCents).toBe(72444)
    expect(parsePricing({ ...api, equipment: {} })).toBeNull()
    expect(parsePricing('nope')).toBeNull()
  })
})

const memory = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init))
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
}
describe('saved progress', () => {
  it('resumes, then clears', () => {
    const st = memory(), f = filled()
    f.devices.pos_computer = { choice: 'have', answers: good, makeModel: 'Dell', details: '' }
    save(f, 3, st)
    expect(load(st)).toEqual({ form: f, step: 3 })
    clear(st)
    expect(load(st)).toBeNull()
  })
  it('survives bad data and blocked storage', () => {
    expect(load(memory({ [STORAGE_KEY]: '{oops' }))).toBeNull()
    expect(load(memory({ [STORAGE_KEY]: 'null' }))).toBeNull()
    const odd = load(memory({ [STORAGE_KEY]: JSON.stringify({ step: 99, form: { intent: 'buy', plan: 'x', registers: 7, pharmacy: null, devices: { pos_computer: { choice: 'have', answers: { os: 'beos' } } } } }) }))!
    expect(odd.step).toBe(5)
    expect(odd.form.plan).toBe('annual')
    expect(odd.form.pharmacy.province).toBe('ON')
    expect(odd.form.devices.pos_computer.answers).toEqual({})
    const blocked = { getItem() { throw new Error() }, setItem() { throw new Error() }, removeItem() { throw new Error() } }
    expect(() => { save(emptyForm(), 1, blocked as never); clear(blocked as never) }).not.toThrow()
    expect(load(blocked as never)).toBeNull()
  })
})

describe('sending', () => {
  it('checks fields', () => {
    expect(formatPostal('l3r5b4')).toBe('L3R 5B4')
    expect(formatPostal('90210')).toBeNull()
    expect(validate(4, filled())).toEqual({})
    expect(Object.keys(validate(4, emptyForm()))).toEqual(expect.arrayContaining(['pharmacy.legalName', 'pharmacy.postalCode', 'contact.email', 'consent']))
    expect(Object.keys(validate(1, emptyForm()))).toHaveLength(6)
  })
  it('builds the contract body', () => {
    const f = filled({ registers: '3' })
    f.devices.barcode_scanner = { choice: 'have', answers: { connection: 'usb', type: '2d', rx_labels_2d: 'no' }, makeModel: ' DS2208 ', details: '' }
    const b = buildPayload(f)
    expect(b.registers).toBe(3)
    expect(b.pharmacy.postalCode).toBe('L3R 5B4')
    expect(b.devices.barcode_scanner).toEqual({ choice: 'have', answers: { connection: 'usb', type: '2d' }, makeModel: 'DS2208', details: '' })
    expect(b).toMatchObject({ company_website: '', consent: true, wantsCall: false })
    expect(b).not.toHaveProperty('turnstileToken')
  })
  it('puts everything they typed in the email', () => {
    const f = filled({ wantsCall: true, callTopic: 'equipment' })
    f.contact.role = 'Pharmacist'
    f.setup.shippingSameAsPharmacy = false
    f.setup.shippingAddress = { street: '99 Dock Rd', unit: '', city: 'Ajax', province: 'ON', postalCode: 'L1S 1A1' }
    f.devices.receipt_printer = { choice: 'have', answers: printer, makeModel: 'TM-T20', details: 'Loud' }
    const url = mailto(f, P)
    expect(url.startsWith('mailto:vantispos@gmail.com?subject=')).toBe(true)
    const body = new URL(url).searchParams.get('body')!
    for (const t of ['1234 Ontario Inc.', 'Maple & Main', '2-10 Main St, Markham, ON L3R 5B4', '905 555 0100', 'Sam Lee', 'sam@example.ca', 'Pharmacist', 'Mornings', 'Kroll', '99 Dock Rd', 'TM-T20', 'Loud', 'Line two & more?', 'about equipment', 'First payment: $3,112.44']) expect(body).toContain(t)
  })
  it('uses the portal figures when complete, and only https trial links', () => {
    const f = filled()
    const r = readResponse({ reference: 'VR-1', needsReview: true, estimate: { lineItems: [{ name: 'Everything', totalCents: 100 }], firstPaymentCents: 100 }, trialLink: 'javascript:alert(1)' }, f, P)!
    expect(r.estimate.firstPaymentCents).toBe(100)
    expect(r.needsReview).toBe(true)
    expect(r.trialLink).toBeUndefined()
    expect(readResponse({ reference: 'VR-1' }, f, P)!.estimate.firstPaymentCents).toBe(363644)
    expect(readResponse({ ok: true }, f, P)).toBeNull()
  })
})
