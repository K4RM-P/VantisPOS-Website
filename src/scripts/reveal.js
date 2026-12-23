// Reveals and annotated markers. Runs on every page load (View Transitions aware).
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function init() {
  const els = [...document.querySelectorAll('[data-reveal], [data-annot]')]
  document.querySelectorAll('[data-reveal="stagger"]').forEach((p) => [...p.children].forEach((c, i) => c.style.setProperty('--i', i)))

  if (!reduce() && 'IntersectionObserver' in window) {
    // Anything already on screen stays put. Only content further down fades in.
    els.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible') })
    document.documentElement.classList.add('js-reveal')
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        const el = e.target
        el.classList.add('is-visible')
        if (el.hasAttribute('data-annot')) el.querySelectorAll('.marker').forEach((m, i) => setTimeout(() => m.classList.add('pulse'), 350 + i * 250))
        io.unobserve(el)
      })
    }, { rootMargin: '0px 0px -6% 0px' })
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
}

document.addEventListener('astro:page-load', init)
