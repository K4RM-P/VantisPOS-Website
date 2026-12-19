import { useState } from 'react'
import { plans, savings, inclusions } from '../../data/pricing'

export default function PricingTable() {
  const [annual, setAnnual] = useState(true)
  return (
    <div>
      <div className="flex justify-center">
        <div role="group" aria-label="Billing period" className="inline-flex rounded-lg border border-slate-300 bg-white p-1">
          {[{ v: false, l: 'Monthly' }, { v: true, l: 'Annual' }].map((o) => (
            <button key={o.l} type="button" aria-pressed={annual === o.v} onClick={() => setAnnual(o.v)}
              className={`min-h-[44px] min-w-[7rem] rounded-md px-5 text-sm font-semibold transition-colors ${annual === o.v ? 'bg-teal-dark text-white' : 'text-slate-700 hover:bg-slate-100'}`}>
              {o.l}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {plans.map((p) => {
          const s = savings(p)
          return (
            <section key={p.id} aria-labelledby={`plan-${p.id}`}
              className={`relative flex flex-col rounded-xl border bg-white p-6 ${p.popular ? 'border-2 border-teal-dark shadow-[0_20px_40px_-28px_rgba(8,80,65,.5)]' : 'border-slate-300'}`}>
              {p.popular && <span className="absolute -top-3 left-6 rounded-full bg-teal-dark px-3 py-1 text-xs font-bold text-white">Most popular</span>}
              <h2 id={`plan-${p.id}`} className="text-xl font-semibold text-ink">{p.name}</h2>
              <p className="mt-1 text-slate-600">{p.blurb}</p>
              <div className="mt-5 min-h-[5.5rem]">
                {p.custom ? (
                  <p className="font-display text-4xl font-semibold text-ink">Custom</p>
                ) : (
                  <>
                    <p className="flex items-baseline gap-1.5">
                      <span className="font-display text-5xl font-semibold text-ink num">${annual ? p.annual : p.monthly}</span>
                      <span className="text-slate-600">CAD per month</span>
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {annual ? <>Billed annually at <span className="num">${(p.annual ?? 0) * 12}</span>. <strong className="text-teal-dark">Save <span className="num">${s.yearly}</span> a year ({s.pct}%)</strong></> : <>Billed monthly. Switch to annual and save <span className="num">{s.pct}%</span></>}
                    </p>
                  </>
                )}
              </div>
              <ul className="mt-5 flex-1 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <svg className="mt-1 h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M16.6 5.6 8.3 14 3.4 9.1" stroke="#085041" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <a href="/contact" className={`btn mt-7 ${p.popular ? 'btn-primary' : 'btn-secondary'}`}>{p.custom ? 'Ask for a quote' : 'Book a demo'}</a>
            </section>
          )
        })}
      </div>
      <ul className="mt-8 grid gap-3 rounded-xl bg-teal-wash p-5 sm:grid-cols-2 lg:grid-cols-4">
        {inclusions.map((i) => (
          <li key={i} className="flex gap-2.5 font-medium text-ink">
            <svg className="mt-1 h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M16.6 5.6 8.3 14 3.4 9.1" stroke="#085041" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {i}
          </li>
        ))}
      </ul>
    </div>
  )
}
