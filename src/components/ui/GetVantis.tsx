import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DEVICE_NAMES, EQUIPMENT_IDS, annualPerMonth, discountFor, freeDaysText, money, nameOf, subscriptionText, TAX_NOTE, yearlySaving, type DeviceId, type Pricing } from '../../lib/getvantis/pricing'
import { answered, check, questionsFor, STATUS_LABEL, type Status } from '../../lib/getvantis/compat'
import { blocked, buildEstimate, type Estimate } from '../../lib/getvantis/estimate'
import { badComputer, clear, emptyForm, load, needsTerminal, onTrial, ordered, save, shown, withIntent, type Address, type Form, type Intent } from '../../lib/getvantis/state'
import { formatPostal, mailto, PROVINCES, send, summary, validate, type Errors, type Success } from '../../lib/getvantis/submit'
import { bookProps, contactHref, type Topic } from '../../lib/booking'
import { TURNSTILE_SITE_KEY } from '../../config/site'
import { Area, Check, Choices, Select, Text } from './fields'

const STEPS: { name: string; title: string; topic: Topic }[] = [
  { name: 'Start', title: 'How would you like to start?', topic: 'demo' },
  { name: 'Your equipment', title: 'What equipment do you have?', topic: 'equipment' },
  { name: 'Your plan', title: 'Choose your plan', topic: 'order' },
  { name: 'Your estimate', title: 'Your estimate', topic: 'order' },
  { name: 'Your pharmacy', title: 'Tell us about your pharmacy', topic: 'setup' },
  { name: 'Review and send', title: 'Check everything, then send', topic: 'order' },
]
const list = (...v: string[]) => v.map((x) => ({ v: x, l: x }))
const BANNERS = list('Independent', 'Pharmasave', 'IDA', 'Guardian', 'PharmaChoice', "Remedy'sRx", 'Other')
const DISPENSING = list('Kroll', 'Fillware', 'PharmaClik or Propel Rx', 'Other', 'None')
const CALL_TOPICS = [{ v: 'demo', l: 'A demo' }, { v: 'equipment', l: 'Equipment' }, { v: 'setup', l: 'Setup' }, { v: 'other', l: 'Something else' }]
const provinces = PROVINCES.map(([v, l]) => ({ v, l }))

const tone: Record<Status, string> = {
  compatible: 'border-teal bg-teal-light text-teal-dark',
  configure: 'border-amber-500 bg-amber-50 text-amber-950',
  not_compatible: 'border-red-300 bg-red-50 text-red-900',
}
const icon: Record<Status, string> = { compatible: 'M16.6 5.6 8.3 14 3.4 9.1', configure: 'M10 4v7M10 15v.5', not_compatible: 'M5 5l10 10M15 5 5 15' }

type Patch = (fn: (f: Form) => Form) => void

export default function GetVantis({ pricing }: { pricing: Pricing }) {
  const [form, setForm] = useState<Form>(emptyForm)
  const [step, setStep] = useState(0)
  const [ready, setReady] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [reviewed, setReviewed] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle')
  const [done, setDone] = useState<Success | null>(null)
  const [token, setToken] = useState('')
  const [tries, setTries] = useState(0) // a Turnstile token works once, so each retry gets a new one
  const trap = useRef<HTMLInputElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  useEffect(() => {
    const saved = load()
    let f = saved?.form ?? emptyForm(), s = saved?.step ?? 0
    const q = new URLSearchParams(location.search)
    const intent = q.get('intent'), plan = q.get('plan')
    if (plan === 'annual' || plan === 'monthly') f = { ...f, plan }
    if (intent === 'buy' || intent === 'trial') { f = withIntent(f, intent); s = Math.max(s, 1) }
    setForm(f); setStep(s); setReviewed(s === 5); setReady(true)
  }, [])
  useEffect(() => { if (ready && !done && form.intent) save(form, step) }, [form, step, ready, done])
  // Move focus to the new step's heading, so the change is announced and the keyboard starts at the top.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    heading.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView({ block: 'start' })
  }, [step, done])

  const patch: Patch = (fn) => { setForm(fn); setErrors({}) }
  const go = (s: number) => { moved.current = true; setErrors({}); setStatus('idle'); setStep(s); if (s === 5) setReviewed(true) }
  const showErrors = (e: Errors) => {
    setErrors(e)
    requestAnimationFrame(() => (top.current?.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus())
  }
  const next = (to = step + 1) => {
    const e = validate(step, form)
    if (Object.keys(e).length) showErrors(e); else go(to)
  }
  const start = (intent: Intent) => { setForm((f) => withIntent(f, intent)); go(reviewed ? 5 : 1) }
  const restart = () => {
    if (!window.confirm('Start over? This clears everything you have entered.')) return
    clear(); setForm(emptyForm()); setReviewed(false); go(0)
  }
  const submit = async () => {
    for (const s of [0, 1, 4]) {
      const e = validate(s, form)
      if (Object.keys(e).length) { go(s); setTimeout(() => showErrors(e), 50); return }
    }
    setStatus('sending')
    try {
      const r = await send(form, pricing, trap.current?.value ?? '', token)
      clear(); moved.current = true; setDone(r)
    } catch { setStatus('failed'); setTries((n) => n + 1) }
  }

  const trial = onTrial(form)
  const count = Object.keys(errors).length
  const cur = STEPS[step]
  // The full estimate is on steps 4 and 6. Everywhere else after the start, a running total stays in view.
  const side = step === 1 || step === 2 || step === 4
  const est = buildEstimate(form, pricing)

  return (
    <div ref={top} className="scroll-mt-20" data-gv data-ready={ready || undefined}>
      {done ? <Done {...{ done, form, pricing, heading }} /> : (
        <>
          <ol className="stepper hidden gap-2 lg:grid lg:grid-cols-6" aria-label="Steps">
            {STEPS.map((s, i) => {
              const inner = <><span className="n num mr-2" aria-hidden="true" />{s.name}</>
              const cls = `flex min-h-11 w-full items-center border-t-[3px] pt-2 text-left text-[0.9375rem] font-semibold ${i < step ? 'border-teal text-teal-dark hover:underline underline-offset-4' : i === step ? 'border-teal-dark text-night' : 'border-slate-200 font-normal text-slate-600'}`
              return <li key={s.name}>{i < step ? <button type="button" onClick={() => go(i)} className={cls}>{inner}</button> : <span className={cls} aria-current={i === step ? 'step' : undefined}>{inner}</span>}</li>
            })}
          </ol>
          <div className="flex min-h-11 items-center justify-between gap-4 lg:mt-2 lg:min-h-0 lg:justify-end">
            <p className="font-semibold text-ink lg:sr-only">Step {step + 1} of {STEPS.length}<span className="font-normal text-slate-600">: {cur.name}</span></p>
            {form.intent && <button type="button" onClick={restart} className="tap link text-sm font-semibold">Start over</button>}
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 lg:hidden" role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-valuetext={`Step ${step + 1} of ${STEPS.length}: ${cur.name}`}>
            <div className="h-full rounded-full bg-teal transition-[width] duration-300" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>

          <div className={side ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16' : step === 0 ? '' : 'max-w-3xl'}>
          <div className="min-w-0">
          <h2 ref={heading} tabIndex={-1} className="t-section mt-8 text-night outline-none lg:mt-10">{cur.title}</h2>
          <div className="mt-7">
            {step === 0 && <Start {...{ form, pricing, start }} />}
            {step === 1 && <Equipment {...{ form, patch, errors, pricing }} />}
            {step === 2 && <Plan {...{ form, patch, pricing }} />}
            {step === 3 && <EstimateStep {...{ form, pricing }} />}
            {step === 4 && <Pharmacy {...{ form, patch, errors }} />}
            {step === 5 && <Review {...{ form, pricing, go }} />}
          </div>

          {step === 5 && TURNSTILE_SITE_KEY && <Turnstile key={tries} onToken={setToken} />}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Company website<input ref={trap} type="text" name="company_website" tabIndex={-1} autoComplete="off" /></label>
          </div>

          {status === 'failed' && <Failed {...{ form, pricing }} />}
          <div role="alert">{count > 0 && <p className="mt-6 rounded border border-red-300 bg-red-50 p-4 font-medium text-red-900">{count === 1 ? Object.values(errors)[0] : `${count} answers are missing or need a fix. They are marked above.`}</p>}</div>

          {step > 0 && (
            <div className="sticky bottom-0 z-20 -mx-5 mt-10 border-t border-slate-200 bg-white px-5 py-3 md:mx-0 md:px-0 md:py-4">
            {side && <p className="mb-2 flex items-baseline justify-between gap-4 text-sm text-slate-700 lg:hidden"><span>{totalLabel(est, trial)} so far</span><strong className="num text-lg text-night">{money(totalOf(est, trial))}</strong></p>}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => go(step - 1)} className="btn btn-lg btn-secondary !px-5">Back</button>
              {step < 5 && <button type="button" onClick={() => next()} className="btn btn-lg btn-primary min-w-40 flex-1 sm:flex-none">Next</button>}
              {step < 5 && reviewed && <button type="button" onClick={() => next(5)} className="btn btn-lg btn-secondary flex-1 !px-4 sm:flex-none">Return to review</button>}
              {step === 5 && <button type="button" onClick={submit} disabled={status === 'sending'} className="btn btn-lg btn-primary min-w-52 flex-1 disabled:opacity-60 sm:flex-none">{status === 'sending' ? 'Sending' : status === 'failed' ? 'Try again' : trial ? 'Start my free trial' : 'Send my request'}</button>}
            </div>
            </div>
          )}
          <Talk topic={cur.topic} />
          </div>
          {side && <SoFar {...{ est, trial }} />}
          </div>
        </>
      )}
    </div>
  )
}

const totalOf = (e: Estimate, trial: boolean) => (trial ? (e.afterTrialCents ?? 0) : e.firstPaymentCents)
const totalLabel = (e: Estimate, trial: boolean) => (trial ? 'First payment, after the trial' : e.equipmentFirst ? 'First payment, equipment' : 'First payment')

function SoFar({ est, trial }: { est: Estimate; trial: boolean }) {
  return (
    <aside className="hidden lg:block" aria-label="Your estimate so far">
      <div className="sticky top-24 mt-10 rounded-2xl bg-mist p-6">
        <p className="font-semibold text-night">Your estimate so far</p>
        <ul className="mt-3 divide-y divide-slate-300 border-y border-slate-300">
          {est.lineItems.map((l) => <li key={l.label} className="flex justify-between gap-4 py-2.5 text-[0.9375rem]"><span>{l.label}</span><span className="num font-medium text-night">{money(l.amountCents)}</span></li>)}
        </ul>
        <p className="mt-4">{totalLabel(est, trial)}</p>
        <p className="num font-display text-4xl font-medium tracking-tight text-night">{money(totalOf(est, trial))}</p>
        <p className="mt-4 text-sm">Nothing to pay today. Your answers are saved on this device.</p>
      </div>
    </aside>
  )
}

const Talk = ({ topic }: { topic: Topic }) => (
  <p className="mt-6 text-slate-700">Prefer to talk it through? <a className="link" {...bookProps(topic)}>Book a call</a> or <a className="link" href={contactHref(topic)}>contact us</a>.</p>
)

/** Takes the place of the free trial when they need our terminal. */
const FreeDays = ({ pricing }: { pricing: Pricing }) => <p className="border-l-2 border-teal pl-4 font-semibold text-night" data-free-days>{freeDaysText(pricing)}</p>

function Start({ form, pricing, start }: { form: Form; pricing: Pricing; start: (i: Intent) => void }) {
  const cls = 'row-link flex w-full flex-col items-start rounded-2xl border border-slate-500 bg-white p-6 text-left transition-colors hover:border-teal-dark hover:bg-mist md:p-9'
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <button type="button" onClick={() => start('buy')} className={cls}>
        <span className="t-sub font-display text-night">Buy Vantis</span>
        <span className="mt-2 flex-1">From {money(annualPerMonth(pricing))} a month. {TAX_NOTE} Use the equipment you have, or add what you need.</span>
        <span className="btn btn-lg btn-primary mt-7 w-full">Build my order </span>
      </button>
      {needsTerminal(form) ? <FreeDays pricing={pricing} /> : <button type="button" onClick={() => start('trial')} className={cls}>
        <span className="t-sub font-display text-night">Start a {pricing.trialDays}-day free trial</span>
        <span className="mt-2 flex-1">Use Vantis on your own Windows computer free for {pricing.trialDays} days, then choose a plan. You can add equipment when you buy.</span>
        <span className="btn btn-lg btn-secondary mt-7 w-full">Try it free</span>
      </button>}
    </div>
  )
}

function Equipment({ form, patch, errors, pricing }: { form: Form; patch: Patch; errors: Errors; pricing: Pricing }) {
  const trial = onTrial(form)
  // Fills in the choice on every card at once. Each one can still be changed below.
  const all = (choice: 'have' | 'need') => patch((f) => ({ ...f, devices: { ...f.devices, ...Object.fromEntries(EQUIPMENT_IDS.map((d) => [d, { ...f.devices[d], choice }])) } }))
  return (
    <div>
      <p className="text-lg">{trial ? 'Tell us what you will use for the trial. You can order equipment later.' : 'Use what you have, and buy only what you need. If you use your own, we check it right away.'}</p>
      {pricing.discount && <p className="mt-4 border-l-2 border-teal pl-4 font-semibold text-night" data-save>{pricing.discount.note}</p>}
      <p className="mt-3 text-sm">{TAX_NOTE}</p>
      {!trial && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="w-full font-semibold text-night sm:w-auto">Quick fill:</span>
          <button type="button" onClick={() => all('need')} className="btn btn-secondary !min-h-11 !px-4">I need all five</button>
          <button type="button" onClick={() => all('have')} className="btn btn-secondary !min-h-11 !px-4">I have all five</button>
        </div>
      )}
      <div className="mt-8">{shown(form).map((d) => <DeviceCard key={d} {...{ d, form, patch, errors, pricing }} />)}</div>
      <div className="border-t border-slate-300 py-8">
        <Choices k="registers" label="How many registers do you have?" value={form.registers} onChange={(v) => patch((f) => ({ ...f, registers: v as Form['registers'] }))} err={errors.registers} options={[{ v: '1', l: '1' }, { v: '2', l: '2' }, { v: '3', l: '3 or more' }]} />
        {(form.registers === '2' || form.registers === '3') && <p className="mt-3 text-slate-700">More than one register: we'll talk it through with you. The estimate covers equipment for one.</p>}
      </div>
      <p className="border-t border-slate-300 pt-6">Your equipment is different, or you're not sure? No problem. We'll configure Vantis for it, or tell you before you pay if it won't work.</p>
    </div>
  )
}

const MODEL_HINT: Record<DeviceId, string> = {
  pos_terminal: 'e.g. Dell OptiPlex 7080', customer_display: 'e.g. Dell P2219H', receipt_printer: 'e.g. Epson TM-T20III', barcode_scanner: 'e.g. Zebra DS2208', cash_drawer: 'e.g. the name on the front', payment_terminal: 'e.g. Square Terminal',
}

function DeviceCard({ d, form, patch, errors, pricing }: { d: DeviceId; form: Form; patch: Patch; errors: Errors; pricing: Pricing }) {
  const dev = form.devices[d]
  const key = `devices.${d}`
  const set = (p: Partial<Form['devices'][DeviceId]>) => patch((f) => ({ ...f, devices: { ...f.devices, [d]: { ...f.devices[d], ...p } } }))
  const sold = d === 'customer_display' ? null : d
  const pc = d === 'pos_terminal'
  const replaced = pc && badComputer(form)
  const result = dev.choice === 'have' && (replaced || answered(d, dev.answers)) ? check(d, dev.answers) : null
  return (
    <section className="border-t border-slate-300 py-8" aria-labelledby={`h-${d}`} data-device={d}>
      <div className="grid gap-x-10 gap-y-4 md:grid-cols-[1fr_20rem] md:items-start">
      <div>
      <h3 id={`h-${d}`} className="t-item text-night">{DEVICE_NAMES[d]}{!sold && <span className="font-normal text-slate-600"> (optional)</span>}</h3>
      {sold && <p className="num mt-0.5 font-semibold text-teal-dark">{money(pricing.equipment[sold])} if you need one</p>}
      {pc && <p className="mt-2 text-slate-600">A 15.6" touchscreen for the cashier, an 11.6" customer display that faces the counter, and a keyboard and mouse. Or use your own computer and screen.</p>}
      {!sold && <p className="mt-2 text-slate-600">We recommend a second screen, so customers see their items and the total. Any monitor Windows sees as a second display works.</p>}
      </div>
      <Choices k={`${key}.choice`} label={`${DEVICE_NAMES[d]}: do you have one?`} hideLabel stretch value={dev.choice} onChange={(v) => set({ choice: v as 'have' | 'need' | 'none' })} err={errors[`${key}.choice`]}
        options={[{ v: 'have', l: pc ? 'I have my own computer' : 'I have one' }, sold ? { v: 'need', l: 'I need one' } : { v: 'none', l: 'No second screen' }]} />
      </div>
      {dev.choice === 'need' && sold && (
        <p className="mt-4 text-ink"><strong className="num">{money(pricing.equipment[sold])}</strong>. {onTrial(form) ? 'You can order it when you buy.' : 'It works with Vantis.'}</p>
      )}
      {dev.choice === 'have' && (
        <div className="mt-6 space-y-6 border-l-2 border-slate-200 pl-5">
          <Text k={`${key}.makeModel`} label="Make and model" optional value={dev.makeModel} onChange={(v) => set({ makeModel: v })} placeholder={MODEL_HINT[d]} hint="Usually on a sticker on the back or underneath. This helps us most." />
          {questionsFor(d, dev.answers).map((q) => {
            const C = q.options.length > 5 ? Select : Choices
            return <C key={q.id} k={`${key}.${q.id}`} label={q.label} value={dev.answers[q.id] ?? ''} onChange={(v) => set({ answers: { ...dev.answers, [q.id]: v } })} err={errors[`${key}.${q.id}`]} options={q.options} />
          })}
          <Text k={`${key}.details`} label="Anything else we should know?" optional value={dev.details} onChange={(v) => set({ details: v })} maxLength={500} />
        </div>
      )}
      <div aria-live="polite">
        {result && (
          <div className={`mt-5 rounded-lg border p-4 ${tone[result.status]}`} data-status={result.status}>
            <p className="flex items-center gap-2 font-semibold">
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d={icon[result.status]} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {STATUS_LABEL[result.status]}
            </p>
            <p className="mt-1">{result.reason}</p>
            {replaced && <p className="mt-2 font-semibold">Our POS terminal is added to your order: {money(pricing.equipment.pos_terminal)}.</p>}
            {result.status === 'not_compatible' && !replaced && <button type="button" onClick={() => set({ choice: 'need' })} className="btn btn-secondary mt-3">Switch to "I need one"</button>}
          </div>
        )}
        {pc && needsTerminal(form) && <div className="mt-5"><FreeDays pricing={pricing} /></div>}
      </div>
    </section>
  )
}

function Plan({ form, patch, pricing }: { form: Form; patch: Patch; pricing: Pricing }) {
  const plans = [
    { v: 'annual' as const, h: 'Annual', price: annualPerMonth(pricing), p: `Billed annually at ${money(pricing.annualCents)}.`, extra: `Best value. Save ${money(yearlySaving(pricing))} a year.` },
    { v: 'monthly' as const, h: 'Monthly', price: pricing.monthlyCents, p: 'Billed every month.', extra: '' },
  ]
  return (
    <div>
      <fieldset>
        <legend className="text-lg">{onTrial(form) ? `Nothing to pay for ${pricing.trialDays} days. Pick the plan you would like after that. You can change your mind.` : needsTerminal(form) ? `Both plans include everything. Pick the one you would like after your ${pricing.trialDays} free days.` : 'Both plans include everything.'}</legend>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {plans.map((o) => (
            <label key={o.v} className={`relative block cursor-pointer rounded-2xl border-2 bg-white p-6 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal ${form.plan === o.v ? 'border-teal-dark bg-mist' : 'border-slate-400 hover:border-teal'}`}>
              <span className="flex items-center gap-3">
                <input type="radio" name="gv-plan" value={o.v} checked={form.plan === o.v} onChange={() => patch((f) => ({ ...f, plan: o.v }))} className="h-6 w-6 accent-teal-dark outline-none" />
                <span className="text-xl font-semibold text-ink">{o.h}</span>
              </span>
              <span className="mt-4 block"><span className="font-display text-5xl font-medium tracking-tight text-night num">{money(o.price)}</span> per month</span>
              <span className="mt-1 block">{o.p}</span>
              {o.extra && <span className="mt-1 block font-semibold text-teal-dark">{o.extra}</span>}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-sm">{TAX_NOTE}</p>
    </div>
  )
}

function Lines({ estimate, trial, pricing }: { estimate: Estimate; trial: boolean; pricing: Pricing }) {
  const total = trial ? (estimate.afterTrialCents ?? 0) : estimate.firstPaymentCents
  return (
    <>
      {trial && (
        <div className="mb-7 border-l-2 border-teal pl-4">
          <p className="t-sub font-display text-night">Free for {pricing.trialDays} days</p>
          <p className="mt-1">Here is what you would pay if you buy after the trial.</p>
        </div>
      )}
      {estimate.equipmentFirst && <div className="mb-5"><FreeDays pricing={pricing} /></div>}
      <dl className="border-t border-slate-300">
        {estimate.lineItems.map((l) => (
          <div key={l.label} className="flex justify-between gap-4 border-b border-slate-300 py-3.5">
            <dt className="text-ink">{l.label}{l.note && <span className="block text-sm text-slate-600">{l.note}</span>}</dt>
            <dd className="num font-medium text-ink">{money(l.amountCents)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 items-baseline py-5 text-lg font-semibold text-night">
          <dt>{trial ? 'First payment after the trial' : estimate.equipmentFirst ? 'First payment, equipment only' : 'First payment'}</dt><dd className="num font-display text-4xl font-medium tracking-tight" data-total>{money(total)}</dd>
        </div>
      </dl>
      <p className="mt-2">{estimate.equipmentFirst ? subscriptionText(pricing) : `Then ${money(estimate.recurring.amountCents)} a ${estimate.recurring.interval}.`} {TAX_NOTE}</p>
    </>
  )
}

function EstimateStep({ form, pricing }: { form: Form; pricing: Pricing }) {
  const est = buildEstimate(form, pricing)
  const bad = blocked(form)
  const shipping = ordered(form).length > 0
  return (
    <div>
      <Lines estimate={est} trial={onTrial(form)} pricing={pricing} />
      {shipping && pricing.shippingNote && <p className="mt-2">{pricing.shippingNote}</p>}
      {Number(form.registers) > 1 && <p className="mt-2">This covers equipment for one register. We'll go over the others with you.</p>}
      {bad.length > 0 && <p className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900">Won't work with Vantis: {bad.map((d) => nameOf(d, 'have')).join(', ')}. You'll need to replace {bad.length > 1 ? 'these' : 'this'} first. Go back to add {bad.length > 1 ? 'them' : 'one'} to your order.</p>}
      {shipping && pricing.discount && !discountFor(pricing, ordered(form)) && <p className="mt-4 border-l-2 border-teal pl-4 font-semibold text-night">{pricing.discount.note}</p>}
      <p className="mt-5 text-lg font-semibold text-teal-dark">Nothing to pay yet.</p>
    </div>
  )
}

function AddressFields({ k, a, set, errors, auto }: { k: string; a: Address; set: (p: Partial<Address>) => void; errors: Errors; auto: string }) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
        <Text k={`${k}.street`} label="Street address" value={a.street} onChange={(street) => set({ street })} err={errors[`${k}.street`]} autoComplete={`${auto} address-line1`} />
        <Text k={`${k}.unit`} label="Unit" optional value={a.unit} onChange={(unit) => set({ unit })} autoComplete={`${auto} address-line2`} maxLength={40} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Text k={`${k}.city`} label="City" value={a.city} onChange={(city) => set({ city })} err={errors[`${k}.city`]} autoComplete={`${auto} address-level2`} maxLength={100} />
        <Select k={`${k}.province`} label="Province" value={a.province} onChange={(province) => set({ province })} options={provinces} />
        <Text k={`${k}.postalCode`} label="Postal code" value={a.postalCode} onChange={(postalCode) => set({ postalCode })} err={errors[`${k}.postalCode`]} autoComplete={`${auto} postal-code`} placeholder="A1A 1A1" />
      </div>
    </>
  )
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-5 border-t border-slate-300 pt-8"><h3 className="t-sub text-night">{title}</h3>{children}</section>
)

function Pharmacy({ form, patch, errors: e }: { form: Form; patch: Patch; errors: Errors }) {
  const ph = (p: Partial<Form['pharmacy']>) => patch((f) => ({ ...f, pharmacy: { ...f.pharmacy, ...p } }))
  const co = (p: Partial<Form['contact']>) => patch((f) => ({ ...f, contact: { ...f.contact, ...p } }))
  const su = (p: Partial<Form['setup']>) => patch((f) => ({ ...f, setup: { ...f.setup, ...p } }))
  const { pharmacy: p, contact: c, setup: s } = form
  return (
    <div className="space-y-12">
      <Group title="Pharmacy">
        <div className="grid gap-5 sm:grid-cols-2">
        <Text k="pharmacy.legalName" label="Legal business name" value={p.legalName} onChange={(legalName) => ph({ legalName })} err={e['pharmacy.legalName']} />
        <Text k="pharmacy.pharmacyName" label="Pharmacy name" value={p.pharmacyName} onChange={(pharmacyName) => ph({ pharmacyName })} err={e['pharmacy.pharmacyName']} autoComplete="organization" />
        </div>
        <Select k="pharmacy.banner" label="Banner" value={p.banner} onChange={(banner) => ph({ banner })} err={e['pharmacy.banner']} options={BANNERS} />
        <AddressFields k="pharmacy" a={p} set={ph} errors={e} auto="billing" />
        <Text k="pharmacy.phone" label="Pharmacy phone" type="tel" value={p.phone} onChange={(phone) => ph({ phone })} err={e['pharmacy.phone']} autoComplete="tel" maxLength={40} />
      </Group>
      <Group title="Contact">
        <div className="grid gap-5 sm:grid-cols-2">
        <Text k="contact.ownerName" label="Owner's name" value={c.ownerName} onChange={(ownerName) => co({ ownerName })} err={e['contact.ownerName']} autoComplete="name" />
        <Text k="contact.email" label="Email" type="email" value={c.email} onChange={(email) => co({ email })} err={e['contact.email']} autoComplete="email" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Text k="contact.role" label="Your role" optional value={c.role} onChange={(role) => co({ role })} autoComplete="organization-title" maxLength={100} />
          <Text k="contact.bestTimeToReach" label="Best time to reach you" optional value={c.bestTimeToReach} onChange={(bestTimeToReach) => co({ bestTimeToReach })} />
        </div>
      </Group>
      <Group title="Setup">
        <Select k="setup.dispensingSystem" label="Dispensing system" value={s.dispensingSystem} onChange={(dispensingSystem) => su({ dispensingSystem })} err={e['setup.dispensingSystem']} options={DISPENSING} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Text k="setup.currentPos" label="Current POS" optional value={s.currentPos} onChange={(currentPos) => su({ currentPos })} />
          <Text k="setup.preferredGoLive" label="Preferred go-live date" optional type="date" value={s.preferredGoLive} onChange={(preferredGoLive) => su({ preferredGoLive })} />
        </div>
        <Check k="setup.shippingSame" checked={s.shippingSameAsPharmacy} onChange={(shippingSameAsPharmacy) => su({ shippingSameAsPharmacy })}>Ship equipment to the pharmacy address</Check>
        {!s.shippingSameAsPharmacy && <AddressFields k="setup.shippingAddress" a={s.shippingAddress} set={(x) => su({ shippingAddress: { ...s.shippingAddress, ...x } })} errors={e} auto="shipping" />}
        <Area k="setup.notes" label="Notes" optional value={s.notes} onChange={(notes) => su({ notes })} />
      </Group>
      <Group title="Would you like a call?">
        <Choices k="wantsCall" label="Would you like a call?" hideLabel value={form.wantsCall ? 'yes' : 'no'} onChange={(v) => patch((f) => ({ ...f, wantsCall: v === 'yes' }))} options={[{ v: 'yes', l: 'Yes, please' }, { v: 'no', l: 'No, email is fine' }]} />
        {form.wantsCall && <Choices k="callTopic" label="What about?" value={form.callTopic} onChange={(callTopic) => patch((f) => ({ ...f, callTopic }))} options={CALL_TOPICS} />}
        <Check k="consent" checked={form.consent} onChange={(consent) => patch((f) => ({ ...f, consent }))} err={e.consent}>
          Vantis can contact me about this request. See the <a className="link" href="/privacy" target="_blank" rel="noopener">privacy policy</a>.
        </Check>
      </Group>
    </div>
  )
}

function Review({ form, pricing, go }: { form: Form; pricing: Pricing; go: (s: number) => void }) {
  const { pharmacy: p, contact: c, setup: s } = form
  const addr = (a: Address) => [`${a.unit.trim() ? `${a.unit}-` : ''}${a.street}`, a.city, `${a.province} ${formatPostal(a.postalCode) ?? a.postalCode}`].filter((x) => x.trim()).join(', ')
  const Row = ({ k, v }: { k: string; v?: string }) => (v?.trim() ? <div className="grid gap-x-4 py-1.5 sm:grid-cols-[12rem_1fr]"><dt className="text-slate-600">{k}</dt><dd className="min-w-0 break-words text-ink">{v}</dd></div> : null)
  const Box = ({ title, to, children }: { title: string; to: number; children: ReactNode }) => (
    <section className="border-t border-slate-300 pt-4">
      <div className="flex items-center justify-between gap-4"><h3 className="t-item text-night">{title}</h3><button type="button" onClick={() => go(to)} className="tap link font-semibold">Edit<span className="sr-only"> {title.toLowerCase()}</span></button></div>
      <dl className="mt-1">{children}</dl>
    </section>
  )
  return (
    <div className="space-y-8">
      <Box title="Request" to={0}><Row k="You chose" v={onTrial(form) ? `${pricing.trialDays}-day free trial` : needsTerminal(form) ? `Buy equipment first, then ${pricing.trialDays} free days` : 'Buy Vantis'} /></Box>
      <Box title="Equipment" to={1}>
        {shown(form).map((d) => {
          const dev = form.devices[d]
          if (d === 'customer_display' && dev.choice !== 'have') return <Row key={d} k={DEVICE_NAMES[d]} v="No second screen" />
          const st = dev.choice === 'have' && answered(d, dev.answers) ? STATUS_LABEL[check(d, dev.answers).status] : ''
          if (d === 'pos_terminal' && badComputer(form)) return <Row key={d} k={DEVICE_NAMES[d]} v={`Added to your order (${money(pricing.equipment.pos_terminal)}). Your own computer won't work with Vantis.`} />
          return <Row key={d} k={nameOf(d, dev.choice)} v={d !== 'customer_display' && dev.choice === 'need' ? `I need one (${money(pricing.equipment[d])})` : [`I have one${dev.makeModel.trim() ? `: ${dev.makeModel}` : ''}`, st, dev.details].filter((x) => x.trim()).join('. ')} />
        })}
        <Row k="Registers" v={form.registers === '3' ? '3 or more' : form.registers} />
      </Box>
      <Box title="Plan" to={2}><Row k="Plan" v={form.plan === 'annual' ? `Annual, ${money(annualPerMonth(pricing))} a month, billed annually` : `Monthly, ${money(pricing.monthlyCents)} a month`} /></Box>
      <Box title="Pharmacy and contact" to={4}>
        <Row k="Legal business name" v={p.legalName} /><Row k="Pharmacy name" v={p.pharmacyName} /><Row k="Banner" v={p.banner} /><Row k="Address" v={addr(p)} /><Row k="Phone" v={p.phone} />
        <Row k="Owner" v={c.ownerName} /><Row k="Email" v={c.email} /><Row k="Role" v={c.role} /><Row k="Best time to reach you" v={c.bestTimeToReach} />
        <Row k="Dispensing system" v={s.dispensingSystem} /><Row k="Current POS" v={s.currentPos} /><Row k="Preferred go-live" v={s.preferredGoLive} />
        <Row k="Shipping" v={s.shippingSameAsPharmacy ? 'Same as the pharmacy' : addr(s.shippingAddress)} /><Row k="Notes" v={s.notes} />
        <Row k="Call" v={form.wantsCall ? `Yes: ${CALL_TOPICS.find((t) => t.v === form.callTopic)?.l}` : 'No'} />
      </Box>
      <section aria-label="Estimate"><Lines estimate={buildEstimate(form, pricing)} trial={onTrial(form)} pricing={pricing} /></section>
      <p className="text-lg font-semibold text-teal-dark">Nothing to pay yet.</p>
    </div>
  )
}

function Failed({ form, pricing }: { form: Form; pricing: Pricing }) {
  const [copied, setCopied] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView({ block: 'center' }) }, [])
  const copy = async () => { try { await navigator.clipboard.writeText(summary(form, pricing)); setCopied(true) } catch { setCopied(false) } }
  return (
    <div ref={box} role="alert" tabIndex={-1} className="mt-6 rounded-xl border border-red-300 bg-red-50 p-5 text-red-900">
      <p className="text-lg font-semibold">We couldn't send your request. Email it to us instead.</p>
      <p className="mt-1">Everything you entered is in the email, and it stays saved on this device.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <a href={mailto(form, pricing)} className="btn btn-primary">Email my request</a>
        <button type="button" onClick={copy} className="btn btn-secondary">{copied ? 'Copied' : 'Copy my details'}</button>
      </div>
    </div>
  )
}

function Done({ done, form, pricing, heading }: { done: Success; form: Form; pricing: Pricing; heading: React.RefObject<HTMLHeadingElement | null> }) {
  const trial = onTrial(form)
  const ships = ordered(form).length > 0
  const next = needsTerminal(form) ? [
    'We review your request and contact you within one business day.',
    'We email you a link to your Vantis account.',
    'You pay for your equipment by Interac e-Transfer, and we ship it to you.',
    `You set up Vantis on your new terminal. Your ${pricing.trialDays} free days start then.`,
    'Your subscription payment is due when your free days end.',
  ] : [
    'We review your request and contact you within one business day.',
    'We email you a link to your Vantis account.',
    trial ? 'You pay by Interac e-Transfer when the trial ends, if you decide to keep Vantis.' : 'You pay by Interac e-Transfer.',
    `You create your license key, download Vantis and set it up.${ships ? ' We ship the equipment you ordered to you.' : ''}`,
  ]
  return (
    <div data-done className="max-w-3xl">
      <h2 ref={heading} tabIndex={-1} className="t-section text-night outline-none">Thanks. We have your request.</h2>
      <p className="mt-3 text-lg">Your reference is <strong className="num whitespace-nowrap text-ink">{done.reference}</strong>. Keep it handy if you contact us.</p>
      {done.needsReview && <p className="mt-4 rounded-lg border border-amber-500 bg-amber-50 p-4 text-amber-950">We'll go over your equipment with you and confirm everything before you pay.</p>}
      {trial && done.trialLink && (
        <div className="mt-8 rounded-2xl bg-teal-light p-6 md:p-8">
          <p className="t-sub font-display text-night">Your free trial is ready</p>
          <p className="mt-1">Set up your account now, then download Vantis.</p>
          <a href={done.trialLink} className="btn btn-lg btn-primary mt-5 w-full sm:w-auto">Set up your account</a>
        </div>
      )}
      <h3 className="t-sub mt-14 text-night">Your estimate</h3>
      <div className="mt-4"><Lines estimate={done.estimate} trial={trial} pricing={pricing} /></div>
      <h3 className="t-sub mt-14 text-night">What happens next</h3>
      <ol className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
        {next.map((t, i) => <li key={t} className="flex gap-4 py-4"><span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-dark font-bold text-white" aria-hidden="true">{i + 1}</span><span className="pt-0.5 text-ink">{t}</span></li>)}
      </ol>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <a className="btn btn-secondary" {...bookProps('order')}>Book a call</a>
        <a className="btn btn-secondary" href={contactHref('order')}>Contact us</a>
      </div>
    </div>
  )
}

function Turnstile({ onToken }: { onToken: (t: string) => void }) {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const w = window as unknown as { turnstile?: { render: (e: HTMLElement, o: object) => string; remove: (id: string) => void } }
    let id: string | undefined, off = false
    const draw = () => { if (!off && el.current && w.turnstile) id = w.turnstile.render(el.current, { sitekey: TURNSTILE_SITE_KEY, callback: onToken, 'expired-callback': () => onToken(''), 'error-callback': () => onToken('') }) }
    if (w.turnstile) draw()
    else {
      const s = document.createElement('script')
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = draw
      document.head.append(s)
    }
    return () => { off = true; onToken(''); if (id) w.turnstile?.remove(id) }
  }, [onToken])
  return <div ref={el} className="mt-6 min-h-[65px]" />
}
