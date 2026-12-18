import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { MapPin, Clock, Plus, Minus, Check, Snowflake, ArrowRight } from 'lucide-react'
import { AREAS, upcomingSlots, CUTS, cutYield, priceAfterDiscount } from '../../../data/catalog.js'
import { useStore } from '../../../lib/store.jsx'
import { go } from '../../../app/router.js'
import { lkr, cls } from '../../../lib/format.js'
import { FishSilhouette } from '../../../components/brand/FishArt.jsx'
import ProductImage, { photoFor } from '../../../components/product/ProductImage.jsx'
import { Badge, Select } from '../../../components/ui/UI.jsx'

// Rising bubbles at random spots
function Bubbles({ n = 14, className = '' }) {
  const [list] = useState(() => Array.from({ length: n }, (_, i) => ({ left: Math.random() * 100, size: 4 + Math.random() * 10, delay: Math.random() * 6, dur: 5 + Math.random() * 6, key: i })))
  return (
    <div className={cls('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      {list.map(b => <span key={b.key} className="bubble absolute bottom-0 rounded-full border border-white/50 bg-white/10" style={{ left: `${b.left}%`, width: b.size, height: b.size, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }} />)}
    </div>
  )
}
export { Bubbles }

// Hero: a promo banner that slides between offers, with photos that pop in and a spinning price stamp.
const SLIDE_MS = 5500
export function Hero() {
  const { products } = useStore()
  const by = id => products.find(p => p.id === id)
  const deals = [...products].filter(p => p.active && p.discount > 0).sort((a, b) => b.discount - a.discount)
  const maxOff = deals[0]?.discount || 0
  const slides = [
    maxOff > 0 && { key: 'deals', kicker: 'Today’s deals', title: <>Up to <span className="text-sun">{maxOff}% off</span><br />fresh seafood</>, sub: 'Prices already cut. Offers end at midnight.', cta: 'Shop the deals', href: '#shop-deals', stamp: [`${maxOff}%`, 'OFF'], pics: deals.slice(0, 3), bg: 'from-[#0d1840] via-[#25388a] to-[#3b55b8]' },
    { key: 'cuts', kicker: 'Free cleaning', title: <>Cleaned and cut<br /><span className="text-sun">exactly your way</span></>, sub: 'Curry cut, steaks, fillet or cubes. Our cutters do it by hand.', cta: 'Choose your fish', href: '#shop-fish', stamp: ['FREE', 'CLEANING'], pics: ['thora', 'kelawalla', 'thalapath'].map(by), bg: 'from-[#08263f] via-[#0f4a6e] to-[#1a7aa3]' },
    { key: 'delivery', kicker: 'Home delivery', title: <>Free delivery<br />over <span className="text-sun">Rs 8,000</span></>, sub: 'Pick a 3 hour slot. Packed on ice, at your door.', cta: 'Start shopping', href: '#shop', stamp: ['3 HR', 'SLOTS'], pics: ['kalapu-kakuluwo', 'weli-isso', 'dallo'].map(by), bg: 'from-[#1a1450] via-[#33308f] to-[#344a92]' },
  ].filter(Boolean)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = slides.length
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => setI(x => (x + 1) % n), SLIDE_MS)
    return () => clearTimeout(t)
  }, [i, paused, n])
  const sl = slides[i % n]
  const ease = [0.22, 1, 0.36, 1]
  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-4" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Offers">
      <div className="relative h-[540px] overflow-hidden rounded-[2rem] text-white sm:h-[400px]">
        <AnimatePresence initial={false}>
          <motion.div key={sl.key} className={cls('absolute inset-0 bg-gradient-to-br', sl.bg)}
            initial={{ clipPath: 'circle(0% at 85% 50%)' }} animate={{ clipPath: 'circle(150% at 85% 50%)' }} exit={{ opacity: 1 }} transition={{ duration: .9, ease }}>
            {/* soft light and rings */}
            <div className="pointer-events-none absolute -right-20 top-1/2 size-[520px] -translate-y-1/2 rounded-full border border-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-4 top-1/2 size-[380px] -translate-y-1/2 rounded-full border border-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute right-[12%] top-[20%] size-72 rounded-full bg-sun/20 blur-3xl" aria-hidden="true" />

            <div className="relative grid h-full items-center gap-4 p-6 sm:grid-cols-[1.1fr_1fr] sm:p-12">
              <div className="z-10 self-start sm:self-center">
                <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35, ease }} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur">
                  <span className="size-1.5 animate-pulse rounded-full bg-sun" />{sl.kicker}
                </motion.p>
                <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .45, duration: .7, ease }} className="mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-extrabold leading-[1.05]">{sl.title}</motion.h1>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .65 }} className="mt-3 max-w-sm text-white/80">{sl.sub}</motion.p>
                <motion.a initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .75, ease }} href={sl.href}
                  className="group mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-sun px-6 font-bold text-[#1b1f33] shadow-[0_10px_30px_-10px_rgba(242,208,34,.8)] transition hover:gap-3">
                  {sl.cta} <ArrowRight size={18} />
                </motion.a>
              </div>

              <div className="absolute bottom-10 left-1/2 h-[200px] w-[300px] -translate-x-1/2 sm:relative sm:left-auto sm:translate-x-0 sm:bottom-auto sm:right-auto sm:h-[300px] sm:w-full">
                {sl.pics.filter(Boolean).map((p, k) => {
                  const pos = [
                    'left-[30%] top-[6%] w-[54%] aspect-square z-20',
                    'left-0 top-[34%] w-[40%] aspect-square z-10',
                    'right-0 top-0 w-[34%] aspect-square z-0',
                  ][k]
                  return (
                    <motion.a key={p.id} href={`#p-${p.id}`} className={cls('absolute block', pos)}
                      initial={{ scale: 0, rotate: -25 }} animate={{ scale: 1, rotate: 0, y: [0, k % 2 ? 8 : -8, 0] }}
                      transition={{ scale: { delay: .4 + k * .12, type: 'spring', stiffness: 220, damping: 14 }, rotate: { delay: .4 + k * .12, type: 'spring', stiffness: 120 }, y: { delay: 1.2, duration: 4 + k, repeat: Infinity, ease: 'easeInOut' } }}
                      whileHover={{ scale: 1.08 }}>
                      <span className="block size-full overflow-hidden rounded-full border-4 border-white/90 shadow-[0_25px_50px_-15px_rgba(0,0,0,.6)]"><ProductImage p={p} /></span>
                      {p.discount > 0 && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#d92d20] px-2.5 py-0.5 text-xs font-extrabold">-{p.discount}%</span>}
                    </motion.a>
                  )
                })}
                <motion.div className="absolute -top-2 left-[14%] z-30 grid size-24 place-items-center sm:left-[8%] sm:size-28" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .9, type: 'spring', stiffness: 260, damping: 12 }} aria-hidden="true">
                  <svg viewBox="0 0 100 100" className="absolute inset-0 size-full spin-slow">
                    <path d="M50 2 L57 13 L70 6 L72 20 L86 18 L82 32 L96 36 L87 47 L98 56 L85 62 L90 76 L76 76 L74 90 L62 84 L54 97 L46 86 L34 95 L30 81 L16 85 L18 71 L4 66 L13 55 L2 46 L15 40 L10 26 L24 26 L26 12 L39 17 Z" fill="#f2d022" />
                  </svg>
                  <span className="relative text-center font-extrabold leading-none text-[#1b1f33]"><span className="block text-xl sm:text-2xl">{sl.stamp[0]}</span><span className="text-[10px] tracking-wider">{sl.stamp[1]}</span></span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* dots with a progress fill */}
        <div className="absolute bottom-4 left-6 z-30 flex gap-2 sm:left-12">
          {slides.map((x, k) => (
            <button key={x.key} onClick={() => setI(k)} aria-label={`Show offer ${k + 1}`} aria-current={k === i % n} className="relative h-2 overflow-hidden rounded-full bg-white/30 transition-all" style={{ width: k === i % n ? 36 : 8 }}>
              {k === i % n && <motion.span key={`${i}-${paused}`} className="absolute inset-y-0 left-0 bg-sun" initial={{ width: 0 }} animate={{ width: paused ? '0%' : '100%' }} transition={{ duration: paused ? 0 : SLIDE_MS / 1000, ease: 'linear' }} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

// The thin promise bar under the banner
export function PromiseBar() {
  const items = ['Free cleaning and cutting', 'Packed on ice', 'Cash on delivery', 'Free delivery over Rs 8,000']
  return (
    <div className="mx-auto max-w-[1440px] px-4">
      <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto rounded-2xl bg-ok/10 px-4 py-2.5 text-sm font-semibold text-ok sm:justify-between">
        {items.map(t => <li key={t} className="flex shrink-0 items-center gap-1.5"><Check size={15} />{t}</li>)}
      </ul>
    </div>
  )
}

export function DeliveryPicker({ compact }) {
  const { delivery, setDelivery } = useStore()
  const slots = upcomingSlots()
  const days = [...new Set(slots.map(s => s.dayLabel))]
  const [day, setDay] = useState(() => slots.find(s => s.id === delivery.slot)?.dayLabel || slots.find(s => s.open && !s.full)?.dayLabel || days[0])
  return (
    <div className={cls('space-y-3', compact ? '' : 'rounded-3xl border border-line bg-raised p-4 shadow-[0_20px_50px_-30px_rgba(20,28,58,.35)]')}>
      <label className="block">
        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"><MapPin size={16} className="text-royal" /> Deliver to</span>
        <Select value={delivery.area || ''} onChange={e => setDelivery(d => ({ ...d, area: e.target.value || null }))}>
          <option value="">Choose your area</option>
          {AREAS.map(a => <option key={a.id} value={a.id}>{a.name} · {lkr(a.fee)}</option>)}
        </Select>
      </label>
      <div>
        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"><Clock size={16} className="text-royal" /> Delivery time</span>
        <div className="mb-2 flex gap-1 rounded-2xl bg-surface p-1">
          {days.map(d => (
            <button key={d} onClick={() => setDay(d)} className={cls('relative h-10 flex-1 rounded-xl text-sm font-semibold', day === d ? 'text-on-royal' : 'text-muted hover:text-ink')}>
              {day === d && <motion.span layoutId={`day-${compact ? 'c' : 'h'}`} className="absolute inset-0 rounded-xl bg-royal" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <span className="relative">{d}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {slots.filter(s => s.dayLabel === day).map(s => {
            const on = delivery.slot === s.id
            const off = !s.open || s.full
            return (
              <button key={s.id} disabled={off} onClick={() => setDelivery(d => ({ ...d, slot: s.id }))}
                className={cls('min-h-14 rounded-xl border px-2 py-1.5 text-center text-sm font-semibold leading-tight transition', on ? 'border-royal bg-ice text-royal ring-2 ring-royal/25' : 'border-line hover:border-royal', off && 'cursor-not-allowed opacity-45 line-through hover:border-line')}>
                {s.time}
                <span className="block text-[11px] font-medium text-muted no-underline">{s.full ? 'Full' : !s.open ? 'Closed' : on ? 'Selected' : 'Available'}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// One product in a grid. The whole card opens the product; the button adds 1 kg cleaned,
// then turns into a stepper so the weight can be changed without leaving the list.
export function ProductCard({ p, i }) {
  const { cart, addToCart, setCartWeight, toast, setFlyer } = useStore()
  const cut = p.cuts.includes('cleaned') ? 'cleaned' : p.cuts[0]
  const inCart = cart.find(x => x.productId === p.id && x.cut === cut)
  const quickAdd = e => {
    e.stopPropagation()
    addToCart(p.id, cut, 1)
    const r = e.currentTarget.getBoundingClientRect()
    setFlyer({ x: r.left + r.width / 2, y: r.top + r.height / 2, img: photoFor(p), key: Date.now() })
    toast(`${p.name}, 1 kg ${CUTS[cut].label.toLowerCase()}, added to cart`)
  }
  const step = (e, d) => { e.stopPropagation(); setCartWeight(p.id, cut, +(inCart.weight + d).toFixed(1)) }
  const low = p.stockKg > 0 && p.stockKg < 5
  const price = priceAfterDiscount(p)
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} exit={{ opacity: 0, scale: .96 }}
      transition={{ duration: .5, delay: (i % 4) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => go(`p-${p.id}`)}
      className="@container group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-raised ring-1 ring-line sm:rounded-3xl transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(13,24,64,.45)] hover:ring-royal/25">
      <div className="relative aspect-[4/3] overflow-hidden bg-ice">
        <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.06]"><ProductImage p={p} /></div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {p.state === 'frozen' ? <Badge tone="frozen" className="bg-raised/90! backdrop-blur"><Snowflake size={12} /> Frozen</Badge> : (p.freshLabel ?? 'Today’s catch') && <Badge tone="ok" className="bg-raised/90! backdrop-blur"><span className="size-1.5 rounded-full bg-ok" /> {p.freshLabel ?? 'Today’s catch'}</Badge>}
          {p.badge && <Badge tone="sun" className="hidden @[230px]:inline-flex">{p.badge}</Badge>}
        </div>
        {p.discount > 0 && <span className="absolute right-3 top-3 rounded-full bg-[#d92d20] px-2.5 py-1 text-xs font-extrabold text-white shadow-lg">-{p.discount}%</span>}
        {low && <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-raised/95 px-2.5 py-1 text-xs font-bold text-warn backdrop-blur"><span className="size-1.5 animate-pulse rounded-full bg-warn" />Only {p.stockKg} kg left</span>}
      </div>
      <div className="flex flex-1 flex-col p-3 @[230px]:p-4">
        <h3 className="text-base font-bold leading-tight @[230px]:text-lg"><a href={`#p-${p.id}`} onClick={e => e.stopPropagation()} className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</a></h3>
        <p className="text-sm text-muted">{p.en}</p>
        <p className="mt-2 hidden text-xs text-muted @[230px]:block">Cleaned: about <span className="font-semibold text-ink">{Math.round(cutYield(p, cut) * 1000)} g</span> from 1 kg</p>
        <div className="mt-auto flex flex-col gap-2 pt-3 @[230px]:flex-row @[230px]:items-end @[230px]:justify-between @[230px]:pt-4">
          <p className="leading-tight">
            <span className={cls('tnum text-lg font-extrabold @[230px]:text-xl', p.discount > 0 && 'text-bad')}>{lkr(price)}</span><span className="text-sm text-muted">/kg</span>
            {p.discount > 0 && <span className="tnum block text-xs text-muted line-through">{lkr(p.pricePerKg)}</span>}
          </p>
          <AnimatePresence mode="popLayout" initial={false}>
            {inCart ? (
              <motion.div key="step" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}
                className="relative z-10 flex h-11 items-center justify-between rounded-full bg-royal text-on-royal" onClick={e => e.stopPropagation()}>
                <button onClick={e => step(e, -0.5)} aria-label={`Less ${p.name}`} className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Minus size={16} /></button>
                <span className="tnum min-w-[3.25rem] text-center text-sm font-bold" aria-live="polite">{inCart.weight} kg</span>
                <button onClick={e => step(e, 0.5)} aria-label={`More ${p.name}`} className="grid size-11 place-items-center rounded-full hover:bg-white/10"><Plus size={16} /></button>
              </motion.div>
            ) : (
              <motion.button key="add" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }} whileTap={{ scale: .92 }}
                onClick={quickAdd} aria-label={`Add 1 kg ${p.name} to cart`}
                className="relative z-10 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-royal px-4 text-sm font-bold text-on-royal transition-colors hover:bg-royal-deep hover:text-white">
                <Plus size={16} /> Add
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  )
}

export function CartFlyer() {
  const { flyer, setFlyer } = useStore()
  if (!flyer) return null
  const cart = [...document.querySelectorAll('[data-cart]')].map(e => e.getBoundingClientRect()).find(r => r.width > 0)
  if (!cart || matchMedia('(prefers-reduced-motion: reduce)').matches) { setTimeout(() => setFlyer(null)); return null }
  const tx = cart.left + cart.width / 2, ty = cart.top + cart.height / 2
  return (
    <motion.div key={flyer.key} className="pointer-events-none fixed z-[70] size-14 overflow-hidden rounded-full border-4 border-white bg-sun shadow-xl"
      initial={{ left: flyer.x - 28, top: flyer.y - 28, scale: 1, opacity: 1 }}
      animate={{ left: [flyer.x - 28, (flyer.x + tx) / 2 - 28, tx - 28], top: [flyer.y - 28, Math.min(flyer.y, ty) - 140, ty - 28], scale: [1, 1.1, .3], opacity: [1, 1, .6] }}
      transition={{ duration: .8, ease: 'easeInOut' }}
      onAnimationComplete={() => { setFlyer(null); [...document.querySelectorAll('[data-cart]')].find(e => e.offsetWidth > 0)?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 350 }) }}>
      {flyer.img ? <img src={flyer.img} alt="" className="h-full w-full object-cover" /> : <FishSilhouette className="m-auto mt-4 w-10" color="#344a92" />}
    </motion.div>
  )
}
