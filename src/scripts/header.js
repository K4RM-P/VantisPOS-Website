let bound = false
function init() {
  const header = document.querySelector('.site-header')
  const btn = document.getElementById('menu-btn')
  const menu = document.getElementById('mobile-menu')
  if (header) header.setAttribute('data-scrolled', String(window.scrollY > 8))
  const path = location.pathname
  document.querySelectorAll('.nav-link').forEach((a) => { const h = a.dataset.href; if (path === h || path.startsWith(h + '/')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
  if (menu) menu.hidden = true
  if (btn) btn.setAttribute('aria-expanded', 'false')
  if (bound || !header) return
  bound = true
  window.addEventListener('scroll', () => header.setAttribute('data-scrolled', String(window.scrollY > 8)), { passive: true })
  const toggle = (open) => { btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open }
  btn?.addEventListener('click', () => toggle(btn.getAttribute('aria-expanded') !== 'true'))
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu && !menu.hidden) { toggle(false); btn.focus() } })
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false) })
}
document.addEventListener('astro:page-load', init)
