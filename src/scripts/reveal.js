const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const els = document.querySelectorAll('[data-reveal]')
if (els.length && !reduce && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-reveal')
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target) } })
  }, { rootMargin: '0px 0px -8% 0px' })
  els.forEach((el) => io.observe(el))
}
