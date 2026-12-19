const header = document.querySelector('.site-header')
if (header) {
  const set = () => header.setAttribute('data-scrolled', String(window.scrollY > 8))
  set(); window.addEventListener('scroll', set, { passive: true })
}
const btn = document.getElementById('menu-btn')
const menu = document.getElementById('mobile-menu')
if (btn && menu) {
  const toggle = (open) => { btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open }
  btn.addEventListener('click', () => toggle(btn.getAttribute('aria-expanded') !== 'true'))
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus() } })
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false)))
}
