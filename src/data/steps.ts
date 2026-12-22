import { pricing } from './pricing'

/** How a pharmacy gets Vantis. Shown on the home page, /switching and /get-started. */
export const steps = [
  { t: 'Send your request', p: 'Tell us what equipment you have, pick a plan and see your price. Or start a free trial on your own Windows computer.' },
  { t: 'We get in touch', p: 'We review it, contact you within one business day, and email a link to your Vantis account.' },
  { t: 'Pay by Interac e-Transfer', p: `On a free trial, you pay when the trial ends, if you decide to keep Vantis. With our terminal, you pay for the equipment first, then get ${pricing.trialDays} free days.` },
  { t: 'Download and set up', p: 'Set it up yourself in about 20 minutes. Prefer a hand? Book a call and we\'ll walk you through it.' },
]
