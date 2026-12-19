export const GET = () => new Response(JSON.stringify({
  name: 'Vantis', short_name: 'Vantis', description: 'Point of sale for independent pharmacies',
  start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#085041',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
}), { headers: { 'Content-Type': 'application/manifest+json' } })
