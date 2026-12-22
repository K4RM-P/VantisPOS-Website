// Compares our compatibility rules with the portal's own code, for every possible answer. Skipped when the portal repo is not here.
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { check, QUESTIONS, type Answers } from '../../src/lib/getvantis/compat'
import { DEVICE_IDS, EQUIPMENT_IDS, FALLBACK_PRICING, freeDaysText, subscriptionText } from '../../src/lib/getvantis/pricing'
import { buildPayload, readResponse } from '../../src/lib/getvantis/submit'
import { buildEstimate } from '../../src/lib/getvantis/estimate'
import { needsTerminal, ordered, type Device } from '../../src/lib/getvantis/state'
import { filled } from './fixture'

const file = ['portal-master', 'vantis-portal'].map((r) => join(homedir(), 'Developer', r, 'src/lib/compatibility.ts')).find(existsSync)

it.skipIf(!file)('matches the portal for every combination of answers', async () => {
  const portal = await import(/* @vite-ignore */ file!)
  let n = 0
  for (const d of DEVICE_IDS) {
    let combos: Answers[] = [{}]
    for (const q of QUESTIONS[d]) combos = combos.flatMap((c) => [c, ...q.options.map((o) => ({ ...c, [q.id]: o.v }))])
    for (const a of combos) {
      const theirs = portal.checkDevice(d, { choice: 'have', answers: a })
      expect(check(d, a), `${d} ${JSON.stringify(a)}`).toEqual({ status: theirs.result, reason: theirs.reason })
      n++
    }
  }
  expect(n).toBeGreaterThan(500)
})

const lib = file && file.replace(/compatibility\.ts$/, '')
it.skipIf(!lib || !existsSync(`${lib}sales/schema.ts`))('sends a body the portal accepts, with the same prices and total', async () => {
  const { signupSchema } = await import(/* @vite-ignore */ `${lib}sales/schema.ts`)
  const pricing = await import(/* @vite-ignore */ `${lib}pricing.ts`)
  for (const plan of ['annual', 'monthly'] as const) for (const intent of ['buy', 'trial'] as const) {
    const f = filled({ plan, intent, wantsCall: true, registers: '3' })
    const parsed = signupSchema.safeParse(buildPayload(f, '', 'token'))
    expect(parsed.error?.issues).toBeUndefined()
    const quote = pricing.buildQuote(plan, EQUIPMENT_IDS.map((d) => pricing.equipmentLine(d)))
    const p = FALLBACK_PRICING
    const ours = buildEstimate(f, p), read = readResponse({ reference: 'VREQ-2345', estimate: pricing.toEstimate(quote) }, f, p)!.estimate
    expect(ours.firstPaymentCents).toBe(quote.first_payment_cents)
    expect(ours.equipmentFirst).toBe(pricing.isEquipmentFirst(quote))
    expect(subscriptionText(p)).toBe(pricing.subscriptionText(p.trialDays))
    expect(freeDaysText(p)).toBe(pricing.freeDaysText(p.trialDays))
    expect([read.firstPaymentCents, read.afterTrialCents, read.recurring]).toEqual([ours.firstPaymentCents, ours.afterTrialCents, ours.recurring])
  }
})

it.skipIf(!lib || !existsSync(`${lib}sales/schema.ts`))('orders the same equipment for the same total as the portal, whatever they own', async () => {
  const { signupSchema } = await import(/* @vite-ignore */ `${lib}sales/schema.ts`)
  const portal = await import(/* @vite-ignore */ file!)
  const pricing = await import(/* @vite-ignore */ `${lib}pricing.ts`)
  expect(FALLBACK_PRICING.discount).toEqual({ name: pricing.SET_DISCOUNT.name, amountCents: pricing.SET_DISCOUNT.amountCents, requires: pricing.SET_DISCOUNT.requires, note: pricing.SET_DISCOUNT.note })
  const one = (choice: Device['choice']): Device => ({ choice, answers: {}, makeModel: '', details: '' })
  const good = { os: 'windows_11', ram: '8_or_more', storage: 'ssd', age: 'under_6' }
  const computers: Answers[] = [{}, good, ...['mac', 'chromebook', 'windows_10_32bit', 'windows_7'].map((os) => ({ ...good, os })), { ...good, ram: 'under_8' }, { ...good, age: '6_or_more' }]
  for (let n = 0; n < 2 ** EQUIPMENT_IDS.length; n++) for (const screen of ['', 'have', 'none'] as const) for (const pc of computers) {
    const f = filled({ intent: 'trial' })
    EQUIPMENT_IDS.forEach((d, i) => { f.devices[d] = one(n & (2 ** i) ? 'need' : 'have') })
    f.devices.customer_display = one(screen)
    f.devices.pos_terminal.answers = pc
    const parsed = signupSchema.safeParse(buildPayload(f))
    expect(parsed.error?.issues).toBeUndefined()
    const theirs = portal.resolveDevices(parsed.data.devices, { choice: 'need' })
    const need = EQUIPMENT_IDS.filter((d) => theirs[d]?.choice === 'need')
    expect(need).toEqual(ordered(f))
    const quote = pricing.buildQuote('annual', need.map((d) => pricing.equipmentLine(d))), ours = buildEstimate(f, FALLBACK_PRICING)
    expect(ours.afterTrialCents ?? ours.firstPaymentCents).toBe(quote.first_payment_cents)
    // Both sides agree on who gets a free trial
    expect(needsTerminal(f)).toBe(!pricing.canTrial(quote))
    expect(buildPayload(f).intent).toBe(pricing.canTrial(quote) ? 'trial' : 'buy')
  }
})
