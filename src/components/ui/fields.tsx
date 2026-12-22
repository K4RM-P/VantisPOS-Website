import type { ReactNode } from 'react'

export const inputCls = 'mt-1.5 block min-h-[48px] w-full rounded border bg-white px-3 text-base text-ink focus:border-teal-dark'
const border = (err?: string) => (err ? 'border-red-700' : 'border-slate-400')
export const idFor = (k: string) => `gv-${k.replace(/\./g, '-')}`

export function FieldError({ k, err }: { k: string; err?: string }) {
  return err ? <p id={`${idFor(k)}-err`} className="mt-1.5 text-sm font-medium text-red-800">{err}</p> : null
}

interface Base { k: string; label: ReactNode; value: string; onChange: (v: string) => void; err?: string; optional?: boolean; hint?: string }
const Label = ({ k, label, optional }: Pick<Base, 'k' | 'label' | 'optional'>) => (
  <label htmlFor={idFor(k)} className="font-semibold text-ink">{label}{optional && <span className="font-normal text-slate-600"> (optional)</span>}</label>
)
const aria = (k: string, err?: string, hint?: string) => ({ 'aria-invalid': err ? true : undefined, 'aria-describedby': [err && `${idFor(k)}-err`, hint && `${idFor(k)}-hint`].filter(Boolean).join(' ') || undefined })

export function Text({ k, label, value, onChange, err, optional, hint, type = 'text', autoComplete, placeholder, inputMode, maxLength = 200 }: Base & { type?: string; autoComplete?: string; placeholder?: string; inputMode?: 'tel' | 'email'; maxLength?: number }) {
  return (
    <div>
      <Label {...{ k, label, optional }} />
      {hint && <p id={`${idFor(k)}-hint`} className="text-sm text-slate-600">{hint}</p>}
      <input id={idFor(k)} type={type} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} placeholder={placeholder} inputMode={inputMode} maxLength={maxLength} required={!optional} className={`${inputCls} ${border(err)}`} {...aria(k, err, hint)} />
      <FieldError k={k} err={err} />
    </div>
  )
}

export function Area({ k, label, value, onChange, optional, rows = 3 }: Base & { rows?: number }) {
  return (
    <div>
      <Label {...{ k, label, optional }} />
      <textarea id={idFor(k)} rows={rows} value={value} maxLength={2000} onChange={(e) => onChange(e.target.value)} className={`${inputCls} py-2 border-slate-400`} />
    </div>
  )
}

export function Select({ k, label, value, onChange, err, optional, options }: Base & { options: { v: string; l: string }[] }) {
  return (
    <div>
      <Label {...{ k, label, optional }} />
      <select id={idFor(k)} value={value} onChange={(e) => onChange(e.target.value)} required={!optional} className={`${inputCls} ${border(err)}`} {...aria(k, err)}>
        <option value="" disabled={!optional}>Choose one</option>
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
      <FieldError k={k} err={err} />
    </div>
  )
}

/** Real radio buttons, drawn as large tappable choices. */
export function Choices({ k, label, value, onChange, err, options, hideLabel, stretch }: Base & { options: { v: string; l: ReactNode }[]; hideLabel?: boolean; stretch?: boolean }) {
  return (
    <fieldset aria-describedby={err ? `${idFor(k)}-err` : undefined}>
      <legend className={hideLabel ? 'sr-only' : 'font-semibold text-ink'}>{label}</legend>
      <div className={`${hideLabel ? '' : 'mt-2'} ${stretch ? 'grid grid-cols-2 gap-3' : 'flex flex-wrap gap-2'}`}>
        {options.map((o) => (
          <label key={o.v} className={`relative flex min-h-[48px] cursor-pointer items-center justify-center rounded-lg border px-4 py-2 text-center font-medium transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal ${value === o.v ? 'border-teal-dark bg-teal-dark text-white' : `bg-white text-ink hover:border-teal-dark hover:bg-teal-wash ${err ? 'border-red-700' : 'border-slate-400'}`}`}>
            <input type="radio" name={idFor(k)} value={o.v} checked={value === o.v} onChange={() => onChange(o.v)} aria-invalid={err ? true : undefined} className="absolute inset-0 cursor-pointer opacity-0" />
            {o.l}
          </label>
        ))}
      </div>
      <FieldError k={k} err={err} />
    </fieldset>
  )
}

export function Check({ k, checked, onChange, err, children }: { k: string; checked: boolean; onChange: (v: boolean) => void; err?: string; children: ReactNode }) {
  return (
    <div>
      <label className="flex min-h-[44px] cursor-pointer items-start gap-3 py-2 text-ink">
        <input id={idFor(k)} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-teal-dark" {...aria(k, err)} />
        <span>{children}</span>
      </label>
      <FieldError k={k} err={err} />
    </div>
  )
}
