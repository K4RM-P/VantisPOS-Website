import { helpPages } from '../data/help'
export const GET = () => new Response(JSON.stringify(helpPages.map((h) => ({
  slug: h.slug, title: h.title, group: h.group, summary: h.summary,
  text: [...h.steps.map((s) => `${s.h} ${s.p}`), ...h.whatIf.map((w) => `${w.q} ${w.a}`)].join(' '),
}))), { headers: { 'Content-Type': 'application/json' } })
