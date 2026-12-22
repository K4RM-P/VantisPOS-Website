// Compares our compatibility rules with the portal's own code, for every possible answer. Skipped when the portal repo is not here.
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { check, QUESTIONS, type Answers } from '../../src/lib/getvantis/compat'
import { DEVICE_IDS, FALLBACK_PRICING } from '../../src/lib/getvantis/pricing'
import { buildPayload, readResponse } from '../../src/lib/getvantis/submit'
import { buildEstimate } from '../../src/lib/getvantis/estimate'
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
  for (const plan of ['annual', 'monthly'] as const) for (const intent of ['buy', 'trial'] as const) for (const hst of [null, '123456789 RT0001']) {
    const f = filled({ plan, intent, wantsCall: true, registers: '3' })
    const parsed = signupSchema.safeParse(buildPayload(f, '', 'token'))
    expect(parsed.error?.issues).toBeUndefined()
    const quote = pricing.buildQuote(plan, DEVICE_IDS.map((d) => pricing.equipmentLine(d)), hst)
    const p = { ...FALLBACK_PRICING, plusTax: Boolean(hst) }
    const ours = buildEstimate(f, p), read = readResponse({ reference: 'VREQ-2345', estimate: pricing.toEstimate(quote) }, f, p)!.estimate
    expect(intent === 'trial' ? ours.afterTrialCents : ours.firstPaymentCents).toBe(quote.first_payment_cents)
    expect([read.firstPaymentCents, read.afterTrialCents, read.recurring]).toEqual([ours.firstPaymentCents, ours.afterTrialCents, ours.recurring])
  }
})
