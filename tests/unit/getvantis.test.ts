import { describe, expect, it } from 'vitest'
import { check, QUESTIONS, answered } from '../../src/lib/getvantis/compat'
import { FALLBACK_PRICING as P, DEVICE_IDS, equipmentTotal, freeDaysText, money, parsePricing, priceNote, softwareText, yearlySaving, type DeviceId } from '../../src/lib/getvantis/pricing'
import { filled } from './fixture'
import { emptyForm, load, needsTerminal, onTrial, ordered, save, shown, clear, STORAGE_KEY, withIntent } from '../../src/lib/getvantis/state'
import { blocked, buildEstimate, hasEverything } from '../../src/lib/getvantis/estimate'
import { buildPayload, formatPostal, mailto, readResponse, validate } from '../../src/lib/getvantis/submit'

const s = (d: DeviceId, a: Record<string, string>) => check(d, a).status
const good = { os: 'windows_11', ram: '8_or_more', storage: 'ssd', age: 'under_6' }
const printer = { brand: 'epson_tm', type: 'thermal_80mm', connection: 'usb' }

/** Owns one of everything, and all of it works. */
const ownsAll = () => {
  const f = filled()
  const answers = { pos_terminal: good, receipt_printer: printer, cash_drawer: { connection: 'printer_cable' }, barcode_scanner: { connection: 'usb', type: '2d' }, payment_terminal: { provider: 'moneris' } }
  for (const [d, a] of Object.entries(answers)) f.devices[d as DeviceId] = { choice: 'have', answers: { ...a } as Record<string, string>, makeModel: '', details: '' }
  return f
}

describe('compatibility', () => {
  it('computer', () => {
    expect(s('pos_terminal', good)).toBe('compatible')
    for (const bad of [{ os: 'mac' }, { os: 'chromebook' }, { os: 'windows_7' }, { os: 'windows_8' }, { os: 'windows_10_32bit' }, { ram: 'under_8' }, { storage: 'hdd' }]) expect(s('pos_terminal', { ...good, ...bad })).toBe('not_compatible')
    for (const q of [{ age: '6_or_more' }, { ram: 'unsure' }]) expect(s('pos_terminal', { ...good, ...q })).toBe('configure')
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
    expect(equipmentTotal(P)).toBe(229300)
    const a = buildEstimate(filled(), P)
    expect(a.firstPaymentCents).toBe(229300)
    expect(a.recurring).toEqual({ plan: 'annual', amountCents: 72444, interval: 'year' })
    const m = buildEstimate(filled({ plan: 'monthly' }), P)
    expect(m.firstPaymentCents).toBe(229300)
    expect(m.recurring).toEqual({ plan: 'monthly', amountCents: 7449, interval: 'month' })
  })
  it.each([
    ['has everything', [], 0], ['printer only', ['receipt_printer'], 16800], ['printer and drawer', ['receipt_printer', 'cash_drawer'], 28500],
    ['terminal, printer and drawer', ['pos_terminal', 'receipt_printer', 'cash_drawer'], 142400], ['all five', ['pos_terminal', 'receipt_printer', 'cash_drawer', 'barcode_scanner', 'payment_terminal'], 229300],
  ] as const)('first payment is equipment only: %s', (_, need, cents) => {
    for (const plan of ['annual', 'monthly'] as const) for (const intent of ['buy', 'trial'] as const) {
      const f = withIntent({ ...ownsAll(), plan }, intent)
      for (const d of need) f.devices[d].choice = 'need'
      const e = buildEstimate(f, P)
      expect(e.firstPaymentCents).toBe(cents)
      expect(e.lineItems).toHaveLength(need.length + (cents >= 142400 ? 1 : 0))
      expect(JSON.stringify(e.lineItems)).not.toMatch(/plan|subscription/i)
      expect(hasEverything(f)).toBe(need.length === 0)
      const mail = decodeURIComponent(mailto(f, P))
      expect(mail).toContain(`First payment (equipment only): ${money(cents)}`)
      expect(mail).toContain(softwareText(P))
      expect(mail.includes('You already have everything you need.')).toBe(need.length === 0)
    }
  })
  it('says they have everything only when every answer is in and all of it works', () => {
    expect(hasEverything(withIntent(emptyForm(), 'trial'))).toBe(false)
    const f = ownsAll()
    f.devices.receipt_printer.answers = { ...printer, type: 'laser' }
    expect([hasEverything(f), buildEstimate(f, P).firstPaymentCents]).toEqual([false, 0])
  })
  it('a trial with their own equipment costs nothing now', () => {
    const f = withIntent({ ...emptyForm(), plan: 'monthly' }, 'trial')
    expect(DEVICE_IDS.every((d) => f.devices[d].choice === (d === 'customer_display' ? '' : 'have'))).toBe(true)
    const e = buildEstimate(f, P)
    expect(e.firstPaymentCents).toBe(0)
    expect(e.recurring.amountCents).toBe(7449)
  })
  it('lists a device to configure at $0 and leaves one that works off', () => {
    const f = filled()
    f.devices.cash_drawer = { choice: 'have', answers: { connection: 'printer_cable' }, makeModel: '', details: '' }
    f.devices.pos_terminal = { choice: 'have', answers: good, makeModel: '', details: '' }
    f.devices.receipt_printer = { choice: 'have', answers: { ...printer, brand: 'other' }, makeModel: 'X', details: '' }
    const e = buildEstimate(f, P)
    expect(e.lineItems.find((l) => l.label === 'Your receipt printer')).toEqual({ label: 'Your receipt printer', amountCents: 0, note: 'Configured by Vantis, no charge' })
    expect(e.lineItems.some((l) => /computer/.test(l.label))).toBe(false)
    expect(e.firstPaymentCents).toBe(35000 + 51900)
  })
  it('never adds tax', () => {
    const e = buildEstimate(filled(), P)
    expect(e.lineItems.map((l) => l.amountCents)).toEqual([123900, 16800, 11700, 35000, 51900, -10000])
    expect(JSON.stringify(e)).not.toMatch(/HST/)
  })
  it('takes $100 off only when the terminal, printer and drawer are all on the order', () => {
    const line = { label: 'Complete set discount (terminal, printer and cash drawer)', amountCents: -10000 }
    expect(buildEstimate(filled(), P).lineItems).toContainEqual(line)
    for (const d of P.discount!.requires) {
      const f = filled()
      f.devices[d].choice = 'have'
      const e = buildEstimate(f, P)
      expect(e.lineItems.some((l) => l.amountCents < 0)).toBe(false)
      expect(e.firstPaymentCents).toBe(239300 - P.equipment[d])
    }
    const f = filled()
    f.devices.barcode_scanner.choice = f.devices.payment_terminal.choice = 'have'
    expect(buildEstimate(f, P).lineItems).toContainEqual(line)
    expect(buildEstimate(filled(), { ...P, discount: null }).firstPaymentCents).toBe(239300)
  })
  it('orders only what they need, and flags what will not work', () => {
    const f = filled()
    f.devices.receipt_printer = { choice: 'have', answers: { ...printer, type: 'laser' }, makeModel: '', details: '' }
    expect(ordered(f)).toEqual(['pos_terminal', 'cash_drawer', 'barcode_scanner', 'payment_terminal'])
    expect(blocked(f)).toEqual(['receipt_printer'])
  })
  it('only the computer decides the free trial, and switching back restores it', () => {
    const f = withIntent(emptyForm(), 'trial')
    f.registers = '1'
    f.devices.pos_terminal.answers = good
    for (const d of ['receipt_printer', 'cash_drawer', 'barcode_scanner', 'payment_terminal'] as const) f.devices[d].choice = 'need'
    expect([onTrial(f), buildPayload(f).intent, buildEstimate(f, P).firstPaymentCents]).toEqual([true, 'trial', 115400])
    for (const pc of [{ choice: 'need' as const, answers: {} }, ...['mac', 'chromebook', 'windows_10_32bit'].map((os) => ({ choice: 'have' as const, answers: { ...good, os } }))]) {
      const n = { ...f, devices: { ...f.devices, pos_terminal: { ...f.devices.pos_terminal, ...pc } } }
      expect([needsTerminal(n), onTrial(n), buildPayload(n).intent]).toEqual([true, false, 'buy'])
      expect(ordered(n)).toContain('pos_terminal')
      expect(shown(n)).not.toContain('customer_display')
      const e = buildEstimate(n, P)
      expect(e).toMatchObject({ firstPaymentCents: 229300 })
      expect(e.lineItems.some((l) => /plan/.test(l.label))).toBe(false)
      expect(decodeURIComponent(mailto(n, P))).toContain('First payment (equipment only): $2,293')
    }
    expect(onTrial(f)).toBe(true)
    expect(onTrial({ ...f, devices: { ...f.devices, pos_terminal: { ...f.devices.pos_terminal, answers: { ...good, age: '6_or_more' } } } })).toBe(true)
  })
  it('words the free days exactly', () => {
    expect(freeDaysText(P)).toBe('You pay for your equipment first, then get 14 free days. They start when you first activate Vantis on your new terminal, and your subscription is due when they end.')
    expect(softwareText(P)).toBe('Then 14 days free. After that, $60.37/month billed annually ($724.44) or $74.49/month.')
    expect(priceNote(P)).toBe(`Your first payment is only the equipment you order from us. If you already have everything, it is $0. ${softwareText(P)} Your free days start when you first activate Vantis.`)
  })
  it('formats money', () => { expect(money(291200)).toBe('$2,912'); expect(money(72444)).toBe('$724.44'); expect(money(-10000)).toBe('-$100'); expect(money(301744)).toBe('$3,017.44') })
  it('reads the API and refuses half an answer', () => {
    const equipment = Object.fromEntries(DEVICE_IDS.map((d) => [d, { name: d, priceCents: 1000 }]))
    const plans = { annual: { perMonthCents: 6037, amountCents: 72444 }, monthly: { perMonthCents: 7449, amountCents: 7449 } }
    const api = { plans, equipment, discount: { ...P.discount, amountCents: 7500 }, tax: { enabled: true, rate: 0.13 }, shippingNote: 'Ships from Ontario.', trialDays: 21 }
    expect(parsePricing(api)).toMatchObject({ annualCents: 72444, monthlyCents: 7449, plusTax: false, shippingNote: 'Ships from Ontario.', trialDays: 21 })
    expect(parsePricing({ ...api, tax: { enabled: false } })?.plusTax).toBe(false)
    expect(parsePricing({ ...api, plans: Object.entries(plans).map(([id, v]) => ({ id, ...v })) })?.annualCents).toBe(72444)
    expect(parsePricing({ ...api, equipment: {} })).toBeNull()
    expect(parsePricing(api)?.discount).toEqual({ ...P.discount, amountCents: 7500 })
    expect(parsePricing({ ...api, discount: null })).toMatchObject({ discount: null })
    for (const discount of [undefined, {}, { ...P.discount, requires: ['pos_set'] }, { ...P.discount, amountCents: '100' }]) expect(parsePricing({ ...api, discount })).toBeNull()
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
    f.devices.pos_terminal = { choice: 'have', answers: good, makeModel: 'Dell', details: '' }
    save(f, 3, st)
    expect(load(st)).toEqual({ form: f, step: 3 })
    clear(st)
    expect(load(st)).toBeNull()
  })
  it('asks about equipment again when it was saved with older items', () => {
    const f = filled(), st = memory()
    f.devices.pos_terminal.choice = ''
    save(f, 5, st)
    expect(load(st)!.step).toBe(1)
  })
  it('survives bad data and blocked storage', () => {
    expect(load(memory({ [STORAGE_KEY]: '{oops' }))).toBeNull()
    expect(load(memory({ [STORAGE_KEY]: 'null' }))).toBeNull()
    const odd = load(memory({ [STORAGE_KEY]: JSON.stringify({ step: 99, form: { intent: 'buy', plan: 'x', registers: 7, pharmacy: null, devices: { pos_terminal: { choice: 'have', answers: { os: 'beos' } } } } }) }))!
    expect(odd.step).toBe(5)
    expect(odd.form.plan).toBe('annual')
    expect(odd.form.pharmacy.province).toBe('ON')
    expect(odd.form.devices.pos_terminal.answers).toEqual({})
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
    for (const t of ['1234 Ontario Inc.', 'Maple & Main', '2-10 Main St, Markham, ON L3R 5B4', '905 555 0100', 'Sam Lee', 'sam@example.ca', 'Pharmacist', 'Mornings', 'Kroll', '99 Dock Rd', 'TM-T20', 'Loud', 'Line two & more?', 'about equipment', 'First payment (equipment only): $2,225', 'No HST is added.']) expect(body).toContain(t)
  })
  it('never counts a subscription line from the portal in the first payment', () => {
    const sub = [{ kind: 'subscription', key: 'subscription', name: 'Vantis subscription, first year', totalCents: 72444 }, { name: 'Vantis subscription, first month', totalCents: 7449 }, { label: 'Vantis annual plan, first year', amountCents: 72444 }]
    const f = ownsAll()
    f.devices.receipt_printer.choice = 'need'
    for (const s of sub) {
      const c = (s.totalCents ?? s.amountCents)!
      const own = readResponse({ reference: 'VR-1', estimate: { lineItems: [s], firstPaymentCents: c } }, ownsAll(), P)!.estimate
      expect(own).toMatchObject({ lineItems: [], firstPaymentCents: 0 })
      const one = readResponse({ reference: 'VR-1', estimate: { lineItems: [{ kind: 'equipment', name: 'Receipt printer (80mm thermal)', totalCents: 16800 }, s], firstPaymentCents: 16800 + c } }, f, P)!.estimate
      expect(one).toMatchObject({ lineItems: [{ label: 'Receipt printer (80mm thermal)', amountCents: 16800 }], firstPaymentCents: 16800 })
    }
    // A total with the subscription hidden in it is not trusted. The new portal's empty order is.
    expect(readResponse({ reference: 'VR-1', estimate: { lineItems: [{ name: 'Receipt printer', totalCents: 16800 }], firstPaymentCents: 89244 } }, f, P)!.estimate.firstPaymentCents).toBe(16800)
    expect(readResponse({ reference: 'VR-1', estimate: { lineItems: [], firstPaymentCents: 0 } }, ownsAll(), P)!.estimate.firstPaymentCents).toBe(0)
  })
  it('uses the portal figures when complete, and only https trial links', () => {
    const f = filled()
    const r = readResponse({ reference: 'VR-1', needsReview: true, estimate: { lineItems: [{ name: 'Everything', totalCents: 10100 }, { name: 'Discount', totalCents: -10000 }], firstPaymentCents: 100 }, trialLink: 'javascript:alert(1)' }, f, P)!
    expect(r.estimate.firstPaymentCents).toBe(100)
    expect(r.needsReview).toBe(true)
    expect(r.trialLink).toBeUndefined()
    expect(readResponse({ reference: 'VR-1' }, f, P)!.estimate.firstPaymentCents).toBe(229300)
    expect(readResponse({ ok: true }, f, P)).toBeNull()
  })
})
