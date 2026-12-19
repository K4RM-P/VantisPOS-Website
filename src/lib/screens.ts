import type { ImageMetadata } from 'astro'
const mods = import.meta.glob<{ default: ImageMetadata }>('/src/assets/screens/*.png', { eager: true })
export function screen(name: string): ImageMetadata {
  const m = mods[`/src/assets/screens/${name}.png`]
  if (!m) throw new Error(`Missing screenshot: ${name}`)
  return m.default
}
