import FishArt from '../brand/FishArt.jsx'
import { cls } from '../../lib/format.js'

// Real photos live in src/assets/fish/<product id>.jpg (or .webp). Admin uploads are stored on the product as a data URL.
const files = import.meta.glob('../../assets/fish/*.{jpg,webp,png}', { eager: true, import: 'default' })
export const PHOTOS = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop().replace(/\.\w+$/, ''), v]))

export function photoFor(p) {
  return p.image || PHOTOS[p.id] || null
}

export default function ProductImage({ p, className = '', imgClass = '', artClass = 'w-[78%]' }) {
  const src = photoFor(p)
  if (src) return <img src={src} alt={`${p.name}, ${p.en}`} loading="lazy" decoding="async" className={cls('h-full w-full object-cover', imgClass)} />
  return <div className={cls('grid h-full w-full place-items-center bg-ice', className)}><FishArt kind={p.art} hue={p.hue} title={`${p.name}, ${p.en}`} className={artClass} /></div>
}
