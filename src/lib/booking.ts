import { BOOKING_URL } from '../config/site'

/** Topics on the contact form. The ids are used in /contact?topic=... links. */
export const topics = [
  { id: 'demo', label: 'A demo' },
  { id: 'equipment', label: 'Help choosing equipment' },
  { id: 'order', label: 'Help with my order' },
  { id: 'setup', label: 'Setup help' },
  { id: 'other', label: 'Something else' },
] as const
export type Topic = (typeof topics)[number]['id']

export const contactHref = (topic: Topic = 'other') => `/contact?topic=${topic}`

/** Props for a "Book a call" link: the booking page in a new tab when it is set, otherwise the contact form. */
export const bookProps = (topic: Topic = 'demo'): { href: string; target?: string; rel?: string } =>
  BOOKING_URL ? { href: BOOKING_URL, target: '_blank', rel: 'noopener' } : { href: contactHref(topic) }
