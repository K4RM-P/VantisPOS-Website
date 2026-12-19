// Every value the team needs to fill in lives here. Empty values hide their feature.
export const SITE_URL = 'https://vantispos.vercel.app'
// Client portal login link. Set PUBLIC_PORTAL_URL (e.g. https://portal.example.com) in the Vercel
// project env once the portal is deployed. Empty hides the "Client login" links.
const PORTAL_BASE = ((import.meta.env.PUBLIC_PORTAL_URL as string | undefined) ?? '').trim().replace(/\/+$/, '')
export const PORTAL_URL: string = PORTAL_BASE ? `${PORTAL_BASE}/login` : ''
export const CONTACT_EMAIL = 'vantispos@gmail.com'
export const PHONE: string = ''
// Booking page (Cal.com, Calendly, etc.). Empty shows the contact form only.
export const BOOKING_URL: string = ''
// YouTube video ID for the hero. Empty shows the product screenshot.
export const YOUTUBE_VIDEO_ID: string = ''
export const FORMSPREE_ID = 'xppzparb'
// Full script tag(s) for analytics. Empty injects nothing.
export const ANALYTICS_SNIPPET: string = ''

export const SITE_NAME = 'Vantis'
export const LOCATION = 'Markham, Ontario'
