import { SITE_URL } from '../config/site'
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', SITE_URL).href}\n`, { headers: { 'Content-Type': 'text/plain' } })
