// Reveals, count-ups, annotated markers, hero tilt. Runs on every page load (View Transitions aware).
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
let tiltCleanup = null

function init() {
  const rm = reduce()
  const root = document.documentElement
  const els = [...document.querySelectorAll('[data-reveal], [data-draw], [data-count], [data-annot]')]

  document.querySelectorAll('[data-reveal="stagger"]').forEach((p) => [...p.children].forEach((c, i) => c.style.setProperty('--i', i)))

  const counters = new Map()
  document.querySelectorAll('[data-count]').forEach((el) => {
    const m = el.textContent.match(/[\d,]+(\.\d+)?/)
    if (!m) return
    const final = parseFloat(m[0].replace(/,/g, ''))
    const dec = (m[1] || '').length - (m[1] ? 1 : 0)
    counters.set(el, { m, final, dec, pre: el.textContent.slice(0, m.index), post: el.textContent.slice(m.index + m[0].length) })
  })

  const run = (el) => {
    const c = counters.get(el)
    if (!c) return
    const w = el.getBoundingClientRect().width
    el.style.display = 'inline-block'; el.style.minWidth = w + 'px'
    const t0 = performance.now(), dur = 1100
    const fmt = (v) => v.toLocaleString('en-CA', { minimumFractionDigits: c.dec, maximumFractionDigits: c.dec })
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3)
      el.textContent = c.pre + fmt(c.final * e) + c.post
      if (k < 1) requestAnimationFrame(tick); else el.textContent = c.pre + fmt(c.final) + c.post
    }
    requestAnimationFrame(tick)
  }

  if (!rm && 'IntersectionObserver' in window) {
    root.classList.add('js-reveal')
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        const el = e.target
        el.classList.add('is-visible')
        if (el.hasAttribute('data-count')) run(el)
        if (el.hasAttribute('data-annot')) el.querySelectorAll('.marker').forEach((m, i) => setTimeout(() => m.classList.add('pulse'), 350 + i * 250))
        io.unobserve(el)
      })
    }, { rootMargin: '0px 0px -8% 0px' })
    els.forEach((el) => io.observe(el))
  }

  // Marker <-> step highlighting
  document.querySelectorAll('[data-annot]').forEach((box) => {
    const set = (n, on) => box.querySelectorAll(`[data-n="${n}"]`).forEach((x) => x.classList.toggle('active', on))
    box.querySelectorAll('[data-n]').forEach((x) => {
      const n = x.dataset.n
      x.addEventListener('mouseenter', () => set(n, true)); x.addEventListener('mouseleave', () => set(n, false))
      x.addEventListener('focusin', () => set(n, true)); x.addEventListener('focusout', () => set(n, false))
    })
  })

  // Hero tilt that settles flat as you scroll
  tiltCleanup?.()
  const tilt = document.querySelector('[data-tilt]')
  if (tilt && !rm) {
    let raf = 0
    const upd = () => {
      raf = 0
      const k = Math.min(1, window.scrollY / (window.innerHeight * 0.55))
      tilt.style.transform = `perspective(1400px) rotateX(${(1 - k) * 12}deg) scale(${0.96 + k * 0.04})`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(upd) }
    upd(); window.addEventListener('scroll', onScroll, { passive: true })
    tiltCleanup = () => window.removeEventListener('scroll', onScroll)
  }
}

document.addEventListener('astro:page-load', init)
