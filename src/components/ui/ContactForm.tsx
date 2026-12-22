import { useEffect, useState, type ComponentProps } from 'react'
import { FORMSPREE_ID, CONTACT_EMAIL } from '../../config/site'
import { topics } from '../../lib/booking'

type Status = 'idle' | 'sending' | 'ok' | 'error'
const input = 'mt-1.5 block min-h-[48px] w-full rounded border border-slate-400 bg-white px-3 text-base text-ink focus:border-teal-dark'

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle')
  const [err, setErr] = useState('')
  const [topic, setTopic] = useState('')
  useEffect(() => {
    const t = topics.find((x) => x.id === new URLSearchParams(location.search).get('topic'))
    if (t) setTopic(t.label)
  }, [])

  const onSubmit: ComponentProps<'form'>['onSubmit'] = async (e) => {
    e.preventDefault()
    const form = e.currentTarget as HTMLFormElement
    const data = new FormData(form)
    if (data.get('_gotcha')) return // honeypot
    setStatus('sending'); setErr('')
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      if (res.ok) { setStatus('ok'); form.reset() } else {
        const j = await res.json().catch(() => null)
        setErr(j?.errors?.map((x: { message: string }) => x.message).join(' ') || ''); setStatus('error')
      }
    } catch { setStatus('error') }
  }

  if (status === 'ok') {
    return (
      <div role="status" className="rounded-xl border border-teal bg-teal-light p-6">
        <p className="font-display text-xl font-semibold text-ink">Thanks, your message is sent</p>
        <p className="mt-2 text-slate-700">We will reply as soon as we can.</p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate={false}>
      <div><label htmlFor="cf-topic" className="font-semibold text-ink">What can we help with?</label>
        <select id="cf-topic" name="topic" required value={topic} onChange={(e) => setTopic(e.target.value)} className={input}>
          <option value="" disabled>Choose one</option>
          {topics.map((t) => <option key={t.id}>{t.label}</option>)}
        </select></div>
      <div><label htmlFor="cf-name" className="font-semibold text-ink">Name</label>
        <input id="cf-name" name="name" type="text" autoComplete="name" required className={input} /></div>
      <div><label htmlFor="cf-pharmacy" className="font-semibold text-ink">Pharmacy name</label>
        <input id="cf-pharmacy" name="pharmacy" type="text" autoComplete="organization" required className={input} /></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="cf-email" className="font-semibold text-ink">Email</label>
          <input id="cf-email" name="email" type="email" autoComplete="email" required className={input} /></div>
        <div><label htmlFor="cf-phone" className="font-semibold text-ink">Phone <span className="font-normal text-slate-600">(optional)</span></label>
          <input id="cf-phone" name="phone" type="tel" autoComplete="tel" className={input} /></div>
      </div>
      <div><label htmlFor="cf-msg" className="font-semibold text-ink">Your message</label>
        <textarea id="cf-msg" name="message" rows={4} className={`${input} py-2`} /></div>
      {/* Honeypot: hidden from people, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Leave this empty<input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button type="submit" disabled={status === 'sending'} className="btn btn-primary w-full sm:w-auto disabled:opacity-60">
        {status === 'sending' ? 'Sending' : 'Send message'}
      </button>
      {status === 'error' && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-red-900">
          Your message did not send. {err} Please try again, or email us at <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      )}
    </form>
  )
}
