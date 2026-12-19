import { useState, useId } from 'react'

type Kind = 'cash' | 'credit'
interface Row { id: number; kind: Kind; value: string }

const SALE_CENTS = 4527
const fmt = (c: number) => `$${(c / 100).toFixed(2)}`
const toCents = (v: string) => {
  const n = Math.round(parseFloat(v.replace(/[^0-9.]/g, '')) * 100)
  return Number.isFinite(n) && n > 0 ? n : 0
}
// Integer-safe floor(cents × 0.02)
const surcharge = (cents: number) => Math.floor((cents * 2) / 100)

export default function SplitTender() {
  const uid = useId()
  const [rows, setRows] = useState<Row[]>([
    { id: 1, kind: 'cash', value: '15.00' },
    { id: 2, kind: 'credit', value: '20.00' },
    { id: 3, kind: 'credit', value: '10.27' },
  ])
  const [next, setNext] = useState(4)

  const paid = rows.reduce((s, r) => s + toCents(r.value), 0)
  const remaining = SALE_CENTS - paid
  const fees = rows.reduce((s, r) => s + (r.kind === 'credit' ? surcharge(toCents(r.value)) : 0), 0)
  const charged = paid + fees
  const hasCash = rows.some((r) => r.kind === 'cash')
  const cards = rows.filter((r) => r.kind === 'credit').length

  const update = (id: number, value: string) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, value } : r)))
  const remove = (id: number) => setRows((rs) => rs.filter((r) => r.id !== id))
  const add = (kind: Kind) => {
    const others = rows.reduce((s, r) => s + toCents(r.value), 0)
    const rest = Math.max(SALE_CENTS - others, 0)
    setRows((rs) => [...rs, { id: next, kind, value: (rest / 100).toFixed(2) }])
    setNext(next + 1)
  }
  const fill = (id: number) => {
    const others = rows.filter((r) => r.id !== id).reduce((s, r) => s + toCents(r.value), 0)
    update(id, (Math.max(SALE_CENTS - others, 0) / 100).toFixed(2))
  }

  const btn = 'inline-flex min-h-[44px] items-center rounded border border-slate-400 bg-white px-4 text-sm font-semibold text-ink hover:border-ink disabled:opacity-40 disabled:hover:border-slate-400'

  return (
    <div className="rounded-xl border border-slate-300 bg-white p-5 md:p-7 shadow-[0_20px_40px_-28px_rgba(8,80,65,.4)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">Example sale</p>
          <p className="text-sm text-slate-600">Sunscreen, vitamin D, bandages, lip balm</p>
        </div>
        <p className="font-display text-3xl font-semibold text-ink num">{fmt(SALE_CENTS)}</p>
      </div>

      <ul className="mt-4 space-y-3">
        {rows.map((r, i) => {
          const cents = toCents(r.value)
          const fee = r.kind === 'credit' ? surcharge(cents) : 0
          const label = r.kind === 'cash' ? 'Cash' : `Credit card ${rows.slice(0, i + 1).filter((x) => x.kind === 'credit').length}`
          return (
            <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[7.5rem_9rem_1fr_auto]">
              <label htmlFor={`${uid}-${r.id}`} className="font-semibold text-ink">{label}</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true">$</span>
                <input id={`${uid}-${r.id}`} inputMode="decimal" value={r.value} onChange={(e) => update(r.id, e.target.value)}
                  className="min-h-[44px] w-full rounded border border-slate-400 pl-7 pr-3 text-right font-semibold text-ink num focus:border-teal-dark" />
              </div>
              <p className="col-span-2 text-sm text-slate-600 num sm:col-span-1 sm:text-right">
                {r.kind === 'credit' ? <>Surcharge <strong className="text-ink">{fmt(fee)}</strong></> : <span className="sr-only">No surcharge</span>}
              </p>
              <span className="col-start-2 row-start-1 flex justify-end gap-1 sm:col-start-auto sm:row-start-auto">
                <button type="button" onClick={() => fill(r.id)} className="min-h-[44px] min-w-[44px] rounded px-2 text-sm font-semibold text-teal-dark underline underline-offset-4">Fill</button>
                <button type="button" onClick={() => remove(r.id)} aria-label={`Remove ${label}`} className="min-h-[44px] min-w-[44px] rounded text-lg text-slate-500 hover:text-ink">&times;</button>
              </span>
            </li>
          )
        })}
      </ul>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => add('cash')} disabled={hasCash}>Add cash</button>
        <button type="button" className={btn} onClick={() => add('credit')} disabled={cards >= 2}>Add a credit card</button>
      </div>

      <dl className="mt-5 space-y-2 border-t border-slate-200 pt-4 num" aria-live="polite">
        <div className="flex justify-between"><dt>Tendered</dt><dd className="font-semibold text-ink">{fmt(paid)}</dd></div>
        <div className="flex justify-between"><dt>Credit surcharge (2% per card)</dt><dd className="font-semibold text-ink">{fmt(fees)}</dd></div>
        <div className="flex justify-between border-t border-slate-200 pt-2 text-lg"><dt className="font-semibold text-ink">Total charged</dt><dd className="font-display text-2xl font-semibold text-ink">{fmt(charged)}</dd></div>
        <div className="flex justify-between"><dt>{remaining > 0 ? 'Still to pay' : remaining < 0 ? 'Over by' : 'Balance'}</dt>
          <dd className={`font-semibold ${remaining === 0 ? 'text-teal-dark' : 'text-ink'}`}>{remaining === 0 ? 'Paid in full' : fmt(Math.abs(remaining))}</dd></div>
      </dl>
      <p className="mt-3 text-sm text-slate-600">Each card pays 2% on its own amount, rounded down to the cent. Cash never carries a surcharge.</p>
    </div>
  )
}
