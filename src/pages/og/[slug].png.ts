import type { APIRoute } from 'astro'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { features } from '../../data/features'
import { helpPages } from '../../data/help'

const font = (pkg: string, f: string) => readFileSync(join(process.cwd(), `node_modules/@fontsource/${pkg}/files/${f}.woff`))
const fraunces = font('fraunces', 'fraunces-latin-600-normal')
const sans = font('public-sans', 'public-sans-latin-500-normal')

const pages: Record<string, { title: string; shot: string }> = {
  home: { title: 'Modern Point of Sale for Independent Pharmacies', shot: 'checkout-cart' },
  features: { title: 'Everything the front store needs', shot: 'checkout-split' },
  pricing: { title: 'Two plans. Everything included.', shot: 'checkout-cart' },
  switching: { title: 'How switching works', shot: 'checkout-cart' },
  equipment: { title: 'Use what you have, or order from us', shot: 'checkout-cart' },
  'get-vantis': { title: 'Buy Vantis, or start a free trial', shot: 'checkout-split' },
  demo: { title: 'Try Vantis in your browser', shot: 'checkout-cart' },
  hardware: { title: 'Works with common pharmacy hardware', shot: 'checkout-cart' },
  security: { title: 'Your data stays in your store', shot: 'backups' },
  about: { title: 'Built in Canada for the pharmacy down the street', shot: 'checkout-cart' },
  faq: { title: 'Questions owners ask', shot: 'checkout-cart' },
  contact: { title: 'Talk to us', shot: 'checkout-cart' },
  'get-started': { title: 'Get started in four steps', shot: 'checkout-cart' },
  help: { title: 'Vantis help centre', shot: 'checkout-cart' },
  ...Object.fromEntries(helpPages.map((h) => [`help-${h.slug}`, { title: h.title, shot: h.shot ?? 'checkout-cart' }])),
  ...Object.fromEntries(features.map((f) => [f.slug, { title: f.headline, shot: f.cardShot }])),
}

export function getStaticPaths() {
  return Object.keys(pages).map((slug) => ({ params: { slug } }))
}

export const GET: APIRoute = async ({ params }) => {
  const p = pages[params.slug as string]
  const shotBuf = await sharp(join(process.cwd(), `src/assets/screens/${p.shot}.png`)).resize({ width: 760 }).jpeg({ quality: 82 }).toBuffer()
  const shot = `data:image/jpeg;base64,${shotBuf.toString('base64')}`
  const h = (type: string, props: Record<string, unknown>, ...children: unknown[]) => ({ type, props: { ...props, children: children.length === 1 ? children[0] : children } })

  const bars = [[4, 46, 30], [32, 30, 46], [60, 6, 70]].map(([x, y, hh]) =>
    h('div', { style: { position: 'absolute', left: x * 0.6, top: y * 0.6, width: 16 * 0.6, height: hh * 0.6, borderRadius: 4, background: 'linear-gradient(#1D9E75,#085041)' } }))

  const tree = h('div', { style: { width: 1200, height: 630, display: 'flex', background: '#F2FAF7', position: 'relative', fontFamily: 'Public Sans' } },
    h('div', { style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 600, padding: '56px 0 56px 64px' } },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: 14 } },
        h('div', { style: { position: 'relative', width: 48, height: 48, display: 'flex' } }, ...bars),
        h('div', { style: { fontFamily: 'Fraunces', fontSize: 40, color: '#161B19' } }, 'Vantis')),
      h('div', { style: { fontFamily: 'Fraunces', fontSize: p.title.length > 40 ? 52 : 64, lineHeight: 1.08, color: '#161B19', display: 'flex' } }, p.title),
      h('div', { style: { fontSize: 26, color: '#434B45', display: 'flex' } }, 'Built in Canada. Set up in about 20 minutes.')),
    h('div', { style: { position: 'absolute', left: 640, top: 96, width: 640, display: 'flex', borderRadius: 14, border: '2px solid #C3C9C6', overflow: 'hidden', background: '#fff' } },
      h('img', { src: shot, width: 640, style: { width: 640 } })),
    h('div', { style: { position: 'absolute', left: 0, bottom: 0, width: 1200, height: 12, background: '#085041', display: 'flex' } }, ''))

  const svg = await satori(tree as never, { width: 1200, height: 630, fonts: [
    { name: 'Fraunces', data: fraunces, weight: 600, style: 'normal' },
    { name: 'Public Sans', data: sans, weight: 500, style: 'normal' },
  ] })
  const png = new Resvg(svg).render().asPng()
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } })
}
