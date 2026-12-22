// Every value the team needs to fill in lives here. Empty values hide their feature.
// PUBLIC_* values come from the Vercel project env (Settings, Environment Variables), then need a redeploy.
const env = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

export const SITE_URL = 'https://vantispos.vercel.app'
// Client portal. PUBLIC_PORTAL_URL overrides the default.
export const PORTAL_BASE: string = (env(import.meta.env.PUBLIC_PORTAL_URL) || 'https://vantis-portal.vercel.app').replace(/\/+$/, '')
export const PORTAL_URL: string = `${PORTAL_BASE}/login`
export const PRICING_API: string = `${PORTAL_BASE}/api/pricing`
export const SIGNUP_API: string = `${PORTAL_BASE}/api/signup-requests`

// Live browser demo. /demo checks that this address really serves Vantis before it is shown.
export const DEMO_URL: string = env(import.meta.env.PUBLIC_DEMO_URL) || 'https://vantis-demo.vercel.app'

export const SUPPORT_EMAIL = 'vantispos@gmail.com'
export const CONTACT_EMAIL = SUPPORT_EMAIL
// Shown only when set.
export const PHONE: string = env(import.meta.env.PUBLIC_SUPPORT_PHONE)
// Booking page (Cal.com, Calendly, etc.). Empty sends "Book a call" to /contact.
export const BOOKING_URL: string = env(import.meta.env.PUBLIC_BOOKING_URL)
// Cloudflare Turnstile on the Get Vantis form. Empty leaves it off.
export const TURNSTILE_SITE_KEY: string = env(import.meta.env.PUBLIC_TURNSTILE_SITE_KEY)
// YouTube video ID for the hero. Empty shows the product screenshot.
export const YOUTUBE_VIDEO_ID: string = ''
export const FORMSPREE_ID = 'xppzparb'
// Full script tag(s) for analytics. Empty injects nothing.
export const ANALYTICS_SNIPPET: string = ''

export const SITE_NAME = 'Vantis'
export const LOCATION = 'Markham, Ontario'
