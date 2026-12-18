import { motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ShoppingBag, Sun, Moon, Fish, Scissors, Truck, Banknote, Phone, MessageCircle, MapPin, Clock, Star, Plus, Store } from 'lucide-react'
import Logo from '../../components/brand/Logo.jsx'
import ProductImage from '../../components/product/ProductImage.jsx'
import { switchTheme } from '../../lib/theme.js'
import { useStore } from '../../lib/store.jsx'
import { AREAS, priceAfterDiscount } from '../../data/catalog.js'
import { SITE, ABOUT, FAQ } from '../../data/site.js'
import { PHOTOS } from '../../components/product/ProductImage.jsx'
import { CardLogos } from '../../components/brand/PayLogos.jsx'
import { lkr, cls } from '../../lib/format.js'
import Journey from './sections/Journey.jsx'
import Reviews from './sections/Reviews.jsx'
import Contact from './sections/Contact.jsx'

const SeaParticles = lazy(() => import('../../components/three/SeaParticles.jsx'))

const ease = [0.22, 1, 0.36, 1]

function FacebookIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" /></svg>
}

// Sun/moon button: the icon turns as it swaps.
function ThemeSwitch({ dark, onToggle }) {
  return (
    <button onClick={onToggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark}
      className="relative grid size-10 place-items-center overflow-hidden rounded-full text-[var(--l-head)] transition hover:bg-[var(--l-chip)] focus-visible:outline-2 focus-visible:outline-[var(--l-accent)]">
      <motion.span key={dark ? 'moon' : 'sun'} initial={{ rotate: -90, scale: .4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} className="grid place-items-center">
        {dark ? <Moon size={18} /> : <Sun size={18} />}
      </motion.span>
    </button>
  )
}

// Section heading: the one place the display face is used below the hero.
function Head({ title, sub, light }) {
  return (
    <div className="max-w-2xl">
      <h2 className={cls('text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05]', light ? 'text-white' : 'text-[var(--l-head)]')}>{title}</h2>
      {sub && <p className={cls('mt-3 text-lg', light ? 'text-white/70' : 'text-[var(--l-muted)]')}>{sub}</p>}
    </div>
  )
}

const WHY = [
  [Fish, 'Fresh daily', 'Bought from the harbour every morning.'],
  [Scissors, 'Cleaned and cut', 'Whole, curry cut, fillet or steaks. Your choice.'],
  [Truck, 'Fast delivery', 'Pick a time slot that suits you.'],
  [Banknote, 'Cash on delivery', 'Pay when your fish arrives.'],
]

const NAV = [['about', 'About us'], ['journey', 'How orders work'], ['delivery', 'Delivery'], ['faq', 'Questions'], ['contact', 'Contact']]

// First page a visitor sees. Today's fish drift past in the hero; the rest of the page is light "sea foam".
export default function Landing({ onShop, start }) {
  const { products, resolvedSkin, setSkinPref } = useStore()
  const dark = resolvedSkin === 'dark'
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [scrolled, setScrolled] = useState(false)
  const [hover, setHover] = useState(null)
  const hero = useRef(null)
  const scroller = useRef(null)
  const highlights = [...products].filter(p => p.active && p.discount > 0).sort((a, b) => b.discount - a.discount)
  // hero columns: deals first, then the rest of today's fish, split into two columns
  const heroFish = [...highlights, ...products.filter(p => p.active && !p.discount)].slice(0, 10)
  const cols = [heroFish.filter((_, i) => i % 2 === 0), heroFish.filter((_, i) => i % 2 === 1)]
  const strip = (highlights.length >= 4 ? highlights : [...highlights, ...products.filter(p => p.active && !p.discount && p.badge)]).slice(0, 6)
  const wa = `https://wa.me/${SITE.whatsappIntl}?text=${encodeURIComponent('Hello Sirilak Sea Food, I would like to order fish.')}`
  const tel = `tel:${SITE.phone.replace(/\s/g, '')}`
  const jump = id => {
    const el = scroller.current?.querySelector(`#land-${id}`)
    if (el) scroller.current.scrollTo({ top: el.offsetTop - 16, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  // While the welcome page is open, the shop behind it must not scroll, so only one scrollbar shows.
  useEffect(() => {
    const root = document.documentElement, prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = prev }
  }, [])
  // opened from an "About Sirilak" link: go straight to that section
  useEffect(() => {
    if (!start) return
    const t = setTimeout(() => jump(start), 350)
    return () => clearTimeout(t)
  }, [start]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggleTheme = e => switchTheme(e, dark ? 'light' : 'dark', setSkinPref)
  const dirs = `https://www.google.com/maps/dir/?api=1&destination=${SITE.geo.join(',')}`

  return (
    <motion.div ref={scroller} onScroll={e => setScrolled(e.currentTarget.scrollTop > 24)} className="fixed inset-0 z-[60] overflow-y-auto overflow-x-hidden land bg-[var(--l-bg)] text-[var(--l-ink)]"
      exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: .5, ease }}>


      {/* Floating nav: one glass capsule that stays at the top while you scroll */}
      <div className="sticky top-0 z-30 h-0">
        <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .1, duration: .6, ease }} className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-5 sm:pt-4 lg:px-10">
          <div className={cls('flex items-center gap-1 rounded-full p-1.5 pl-4 ring-1 ring-[var(--l-line)] backdrop-blur-xl transition-[background-color,box-shadow] duration-500',
            scrolled ? 'bg-[color-mix(in_srgb,var(--l-card)_82%,transparent)] shadow-[0_18px_40px_-22px_rgba(13,24,64,.55)]' : 'bg-[color-mix(in_srgb,var(--l-card)_80%,transparent)]')}>
            <button onClick={() => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-[var(--l-accent)]">
              <Logo white={dark} markClass="h-7 sm:h-8" seaClass="h-3 sm:h-[14px]" />
            </button>
            <nav aria-label="On this page" className="mx-auto hidden items-center lg:flex" onMouseLeave={() => setHover(null)}>
              {NAV.map(([id, t]) => (
                <button key={id} onClick={() => jump(id)} onMouseEnter={() => setHover(id)} onFocus={() => setHover(id)}
                  className="relative rounded-full px-4 py-2 text-sm font-semibold text-[var(--l-muted)] transition-colors hover:text-[var(--l-head)] focus-visible:outline-2 focus-visible:outline-[var(--l-accent)]">
                  {hover === id && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-[var(--l-chip)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  {t}
                </button>
              ))}
            </nav>
            <span className="flex-1 lg:hidden" />
            <a href={tel} aria-label={`Call ${SITE.phone}`} className="hidden size-10 place-items-center rounded-full text-[var(--l-head)] transition hover:bg-[var(--l-chip)] sm:grid"><Phone size={17} /></a>
            <ThemeSwitch dark={dark} onToggle={toggleTheme} />
            <motion.button onClick={onShop} whileHover={{ scale: 1.04 }} whileTap={{ scale: .96 }}
              className="ml-1 inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#f2d022] px-4 sm:px-5 text-sm font-bold text-[#1b1f33] focus-visible:outline-2 focus-visible:outline-[var(--l-accent)]">
              <ShoppingBag size={16} /> Shop
            </motion.button>
          </div>
        </motion.header>
      </div>

      {/* 1. Hero: deep-sea navy. Words on the left; on the right two tilted columns of today's fish drift past,
          one up and one down, like a fish counter seen from above. Bubbles (three.js) rise through it all. */}
      <section ref={hero} className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#0a1233] text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[radial-gradient(60%_70%_at_78%_45%,rgba(52,74,146,.75),transparent_70%),radial-gradient(45%_50%_at_10%_90%,rgba(52,74,146,.4),transparent_70%)]" />
        {!calm && <Suspense fallback={null}><SeaParticles count={90} className="-z-10" /></Suspense>}

        {/* the drifting fish columns (desktop) */}
        <div className="hero-cols absolute inset-y-0 right-[-4%] hidden w-[50%] rotate-[-8deg] scale-110 lg:block">
          <div className="grid h-full grid-cols-2 gap-5">
            {[cols[0], cols[1]].map((col, c) => (
              <div key={c} className={cls('vbelt-mask group/col overflow-hidden', c === 1 && 'pt-24')}>
                <ul className={cls('vbelt flex flex-col gap-5 group-hover/col:[animation-play-state:paused]', c === 1 && 'vbelt-rev')} style={{ animationDuration: `${col.length * 7}s` }}>
                  {[...col, ...col].map((p, k) => (
                    <li key={k} aria-hidden={k >= col.length || undefined}>
                      <button onClick={() => onShop('p-' + p.id)} tabIndex={k >= col.length ? -1 : 0}
                        className="group relative block w-full overflow-hidden rounded-3xl bg-[#13205a] text-left shadow-[0_24px_50px_-24px_rgba(0,0,0,.7)] ring-1 ring-white/10 outline-none focus-visible:ring-4 focus-visible:ring-[#f2d022]">
                        <span className="block aspect-[4/3] transition duration-500 group-hover:scale-105"><ProductImage p={p} /></span>
                        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-[linear-gradient(0deg,rgba(10,18,51,.92),rgba(10,18,51,0))] px-4 pb-3 pt-10">
                          <span>
                            <span className="block text-lg font-bold leading-tight">{p.name}</span>
                            <span className="tnum text-sm font-bold text-[#f2d022]">{lkr(priceAfterDiscount(p))}/kg</span>
                          </span>
                          {p.discount > 0 && <span className="rounded-full bg-[#f2d022] px-2.5 py-1 text-xs font-extrabold text-[#1b1f33]">-{p.discount}%</span>}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        {/* a navy wash so the words always read over the fish */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 -z-0 hidden w-[60%] bg-[linear-gradient(90deg,#0a1233_55%,rgba(10,18,51,0))] lg:block" />

        <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-36 pt-32 sm:px-8 lg:px-10">
          <div className="max-w-[620px]">
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, ease }}
              className="flex items-center gap-3 text-sm font-bold tracking-wide text-[#f2d022]">
              <span aria-hidden="true" className="h-0.5 w-10 rounded-full bg-[#f2d022]" />Fresh fish delivery from Battaramulla
            </motion.p>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,6vw,5rem)] font-extrabold leading-[1] tracking-[-0.02em]">
              {[['Fresh from', ' the sea,'], ['to your door.']].map((parts, i) => (
                <span key={i} className="block overflow-hidden pb-1.5">
                  <motion.span className="block whitespace-nowrap" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: .3 + i * .12, duration: .9, ease }}>
                    {parts[0]}{parts[1] && <><br />{parts[1]}</>}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .65, ease }} className="mt-6 max-w-[48ch] text-lg leading-relaxed text-white/80">
              Pick your fish from our Battaramulla counter. We clean and cut it the way you like and bring it to your door the same day, ready for tonight’s curry.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8, ease }} className="mt-9 flex flex-wrap items-center gap-3">
              <motion.button onClick={onShop} whileHover={{ y: -2 }} whileTap={{ scale: .97 }}
                className="inline-flex h-14 items-center gap-2.5 rounded-xl bg-[#f2d022] px-8 text-lg font-bold text-[#1b1f33] shadow-[0_18px_40px_-16px_rgba(242,208,34,.7)] outline-none focus-visible:ring-4 focus-visible:ring-white/60">
                <ShoppingBag size={20} /> Shop now
              </motion.button>
              <a href={SITE.facebook} target="_blank" rel="noreferrer"
                className="inline-flex h-14 items-center gap-2 rounded-xl px-7 font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-white/60">
                <FacebookIcon /> Visit our page
              </a>
            </motion.div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-9 flex items-center gap-2.5 text-[15px] text-white/75">
              <span className="flex gap-0.5 text-[#f2d022]" aria-hidden="true">{Array.from({ length: 5 }, (_, k) => <Star key={k} size={15} fill={k < 4 ? 'currentColor' : 'none'} />)}</span>
              Rated {ABOUT.facts[0][1]} by {ABOUT.facts[1][1]} customers
            </motion.p>
          </div>

          {/* phones and tablets: the same fish as one moving row under the words */}
          <div className="belt-mask -mx-5 mt-10 overflow-hidden lg:hidden">
            <ul className="belt flex w-max gap-3 px-2" style={{ animationDuration: `${cols[0].length * 6}s` }}>
              {[...cols[0], ...cols[0]].map((p, k) => (
                <li key={k} aria-hidden={k >= cols[0].length || undefined}>
                  <button onClick={() => onShop('p-' + p.id)} tabIndex={k >= cols[0].length ? -1 : 0} className="relative block w-44 overflow-hidden rounded-2xl ring-1 ring-white/10">
                    <span className="block aspect-[4/3]"><ProductImage p={p} /></span>
                    <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(10,18,51,.92),rgba(10,18,51,0))] px-3 pb-2 pt-6 text-left">
                      <span className="block text-sm font-bold leading-tight">{p.name}</span>
                      <span className="tnum text-xs font-bold text-[#f2d022]">{lkr(priceAfterDiscount(p))}/kg</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* a soft wave that hands the hero over to the page */}
        <svg aria-hidden="true" viewBox="0 0 1440 90" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-14 w-full text-[var(--l-bg)] sm:h-20">
          <path fill="currentColor" d="M0 52 C 240 92 480 92 720 58 S 1200 10 1440 44 V90 H0 Z" />
          <path fill="currentColor" fillOpacity=".35" d="M0 34 C 260 74 520 70 760 44 S 1220 0 1440 26 V90 H0 Z" />
        </svg>
      </section>

      {/* 3. Why choose us: a quiet row, no cards */}
      <section id="land-why" className="relative z-10 mx-auto -mt-10 max-w-[1440px] px-5 sm:-mt-16 lg:px-10">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-3xl bg-[var(--l-card)] p-6 shadow-[0_30px_70px_-30px_rgba(13,24,64,.45)] ring-1 ring-[var(--l-line)] sm:p-9 md:grid-cols-4">
          {WHY.map(([Icon, t, s]) => (
            <li key={t} className="flex flex-col gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#344a92] text-[#f2d022]"><Icon size={22} /></span>
              <span className="text-lg font-bold leading-tight">{t}</span>
              <span className="text-[15px] leading-relaxed text-[var(--l-muted)]">{s}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* About Sirilak: the story on the left, the two Sirilak brands on the right */}
      <section id="land-about" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-start">
          <div>
            <Head title="About Sirilak" />
            <div className="mt-5 max-w-[62ch] space-y-4 text-lg leading-relaxed text-[var(--l-soft)]">
              {ABOUT.story.map(t => <p key={t}>{t}</p>)}
            </div>
            <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-5">
              {ABOUT.facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-[var(--l-muted)]">{k}</dt>
                  <dd className="tnum font-display text-3xl font-extrabold text-[var(--l-head)]">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-[var(--l-faint)]">Rating from public online listings of our Battaramulla shop.</p>
          </div>
          <div>
            <p className="mb-4 text-lg font-bold text-[var(--l-head)]">One family, two stores</p>
            <ul className="space-y-4">
              {ABOUT.brands.map((b, i) => {
                const sea = i === ABOUT.brands.length - 1
                return (
                  <li key={b.name} className={cls('flex items-center gap-4 rounded-3xl p-5', sea ? 'bg-[#0d1840] text-white' : 'bg-[var(--l-card)] text-[var(--l-head)] ring-1 ring-[var(--l-line)]')}>
                    <span className={cls('grid size-14 shrink-0 place-items-center rounded-2xl', sea ? 'bg-[#f2d022] text-[#0d1840]' : 'bg-[var(--l-chip)] text-[var(--l-accent)]')}>{sea ? <Fish size={26} /> : <Store size={26} />}</span>
                    <span className="flex-1">
                      <span className="block text-xl font-bold">{b.name}</span>
                      <span className={cls('block text-[15px]', sea ? 'text-white/75' : 'text-[var(--l-muted)]')}>{b.text}</span>
                    </span>
                    {sea && <span className="rounded-full bg-[#f2d022] px-3 py-1 text-xs font-extrabold text-[var(--l-head)]">You are here</span>}
                  </li>
                )
              })}
            </ul>
            {/* the real shop: address, phone and directions */}
            <div className="mt-4 overflow-hidden rounded-3xl bg-[var(--l-card)] ring-1 ring-[var(--l-line)]">
              <div className="relative h-28 bg-[var(--l-map)]" aria-hidden="true">
                <svg viewBox="0 0 400 112" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
                  <path d="M-10 70 C 80 40, 160 100, 260 60 S 380 30, 420 50" fill="none" className="stroke-[var(--l-card)]" strokeWidth="14" />
                  <path d="M120 -10 L 170 130" className="stroke-[var(--l-card)]" strokeWidth="9" />
                  <path d="M300 -10 C 280 40, 320 80, 290 130" className="stroke-[var(--l-card)]" strokeWidth="6" fill="none" />
                  <path d="M-10 20 L 420 28" className="stroke-[var(--l-card)]" strokeWidth="4" />
                </svg>
                <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-[70%] place-items-center rounded-full bg-[#0d1840] text-[#f2d022] shadow-lg ring-4 ring-[var(--l-card)]"><MapPin size={20} /></span>
              </div>
              <div className="p-5">
                <p className="text-lg font-bold text-[var(--l-head)]">Visit our shop</p>
                <p className="mt-1 text-[15px] leading-relaxed text-[var(--l-muted)]">{SITE.address}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={dirs} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#344a92] px-5 text-sm font-bold text-white transition hover:bg-[#0d1840]"><MapPin size={16} /> Get directions</a>
                  <a href={tel} className="tnum inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-[var(--l-head)] ring-1 ring-[var(--l-line)] transition hover:bg-[var(--l-chip)]"><Phone size={16} /> {SITE.phone}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Today's highlights: a moving price strip on a yellow band */}
      {strip.length > 0 && (
        <section className="mt-20 -rotate-1 bg-[#f2d022] py-7 text-[#1b1f33] sm:mt-24">
          <div className="mx-auto mb-5 flex max-w-[1440px] flex-wrap items-baseline justify-between gap-2 px-5 lg:px-10">
            <h2 className="font-display text-3xl font-extrabold">Today’s catch deals</h2>
            <button onClick={onShop} className="text-sm font-bold underline underline-offset-4">See all in the shop</button>
          </div>
          <div className="belt-mask group/belt overflow-hidden">
            <ul className="belt flex w-max gap-4 px-2 group-hover/belt:[animation-play-state:paused]" style={{ animationDuration: `${strip.length * 6}s` }}>
              {[...strip, ...strip, ...strip, ...strip].map((p, k) => (
                <li key={k} aria-hidden={k >= strip.length || undefined}>
                  <button onClick={onShop} tabIndex={k >= strip.length ? -1 : 0} className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-left shadow-[0_8px_20px_-12px_rgba(27,31,51,.5)]">
                    <span className="block size-14 overflow-hidden rounded-full"><ProductImage p={p} /></span>
                    <span>
                      <span className="block font-bold leading-tight">{p.name}</span>
                      <span className="flex items-baseline gap-1.5 text-sm">
                        <span className="tnum font-extrabold text-[#c41d12]">{lkr(priceAfterDiscount(p))}/kg</span>
                        {p.discount > 0 && <span className="tnum text-xs text-[#6b7280] line-through">{lkr(p.pricePerKg)}</span>}
                      </span>
                    </span>
                    {p.discount > 0 && <span className="ml-1 rounded-full bg-[#c41d12] px-2 py-0.5 text-xs font-extrabold text-white">-{p.discount}%</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 5. The order status flow from order to doorstep */}
      <Journey dark={dark} calm={calm} />

      {/* 6. Delivery areas and times */}
      <section id="land-delivery" className="mx-auto mt-6 max-w-[1280px] px-5 lg:px-10">
        <div className="grid gap-10 rounded-[2rem] bg-[var(--l-card)] p-6 shadow-[0_30px_60px_-40px_rgba(13,24,64,.45)] sm:p-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Head title="Where we deliver" sub={`We deliver to these areas around Colombo. ${SITE.deliveryHours}.`} />
            <ul className="mt-8 space-y-3">
              {SITE.slots.map(s => (
                <li key={s} className="flex items-center gap-3 font-semibold"><span className="grid size-9 place-items-center rounded-xl bg-[var(--l-chip)] text-[var(--l-accent)]"><Clock size={17} /></span>{s}</li>
              ))}
            </ul>
            <p className="mt-6 text-[15px] text-[var(--l-muted)]">{SITE.cutoff}. Free delivery on orders over Rs 8,000.</p>
          </div>
          <ul className="flex flex-wrap content-start gap-2.5">
            {AREAS.map(a => (
              <li key={a.id} className="flex items-center gap-2 rounded-full border border-[var(--l-line)] bg-[var(--l-chip)] py-2 pl-3 pr-4 text-[15px]">
                <MapPin size={15} className="text-[var(--l-accent)]" />
                <span className="font-semibold">{a.name}</span>
                <span className="tnum whitespace-nowrap text-sm text-[var(--l-muted)]">{lkr(a.fee)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. Reviews: score, filters, cards and a form to add your own */}
      <Reviews />

      {/* Follow on Facebook: three "posts" of today's fish beside the call to follow */}
      <section className="mx-auto max-w-[1200px] px-5 pt-24 lg:px-10">
        <div className="relative grid items-center gap-10 overflow-hidden rounded-[2rem] bg-[#344a92] p-7 text-white sm:p-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#1877f2]"><FacebookIcon size={30} /></span>
            <h2 className="mt-6 text-[clamp(1.9rem,3.6vw,2.8rem)] font-extrabold leading-[1.05]">Follow Sirilak on Facebook</h2>
            <p className="mt-3 max-w-md text-lg text-white/80">See today’s catch, new offers and news from the shop first.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={SITE.facebook} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-[#0d1840] transition hover:bg-[#f2d022] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><FacebookIcon /> Follow our page</a>
              <a href={SITE.messenger} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold ring-1 ring-white/40 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"><MessageCircle size={18} /> Message us</a>
            </div>
            <p className="mt-5 text-sm text-white/60">{SITE.facebook.replace('https://www.', '')}</p>
          </div>
          <div className="relative mx-auto flex h-64 w-full max-w-sm items-center justify-center sm:h-72" aria-hidden="true">
            {['thalapath', 'kiri-isso', 'thora'].map((id, i) => PHOTOS[id] && (
              <motion.div key={id} className="absolute w-32 rounded-2xl bg-white p-2 pb-3 shadow-[0_24px_40px_-20px_rgba(10,18,51,.7)] sm:w-44"
                style={{ rotate: [-9, 2, 10][i], x: [-84, 0, 84][i], y: [10, -16, 14][i], zIndex: i === 1 ? 2 : 1 }}
                whileHover={{ y: -24, rotate: 0, zIndex: 3 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
                <img src={PHOTOS[id]} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                <span className="mt-2 flex items-center gap-1.5 px-1 text-xs font-semibold text-[#4b587e]"><span className="size-4 rounded-full bg-[#344a92]" /> Sirilak Sea Food</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Questions: native details/summary so it works with keyboard and screen readers */}
      <section id="land-faq" className="mx-auto max-w-[1040px] px-5 pt-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Head title="Questions people ask" sub="Something else on your mind? Call or WhatsApp us." />
          <div className="divide-y divide-[var(--l-line)] border-y border-[var(--l-line)]">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold text-[var(--l-head)] outline-none focus-visible:ring-2 focus-visible:ring-[#344a92] [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--l-card)] text-[var(--l-accent)] transition-transform duration-300 group-open:rotate-45"><Plus size={18} /></span>
                </summary>
                <p className="max-w-[60ch] pb-5 text-[16px] leading-relaxed text-[var(--l-muted)]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Contact: quick ways to reach the shop and a message form */}
      <Contact />

      {/* 9. Footer */}
      <footer className="bg-[var(--l-foot)] text-white/75">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-12 md:flex-row md:items-center md:justify-between lg:px-10">
          <div>
            <Logo white stacked markClass="h-16" seaClass="h-4" />
            <p className="mt-4 max-w-xs">Fresh fish, delivered with care. Part of Sirilak Store, with Sirilak Super.</p>
          </div>
          <div className="space-y-2 text-[15px]">
            <p className="flex items-center gap-2"><Clock size={16} className="text-[#f2d022]" /> {SITE.openHours}</p>
            <p className="flex items-center gap-2"><Truck size={16} className="text-[#f2d022]" /> {SITE.deliveryHours}</p>
          </div>
          <div className="flex gap-3">
            <a href={SITE.facebook} target="_blank" rel="noreferrer" aria-label="Sirilak on Facebook" className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#1877f2]"><FacebookIcon size={20} /></a>
            <a href={wa} target="_blank" rel="noreferrer" aria-label="Sirilak on WhatsApp" className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#25d366]"><MessageCircle size={19} /></a>
            <a href={tel} aria-label="Call Sirilak" className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#344a92]"><Phone size={18} /></a>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-5 text-sm text-white/50 lg:px-10">
            <p>© 2026 {SITE.company}. All rights reserved.{SITE.placeholders && ' WhatsApp number and opening hours on this page are placeholders.'}</p>
            <button onClick={() => onShop('privacy')} className="font-semibold text-white/75 underline-offset-4 hover:text-white hover:underline">Privacy policy</button>
            <p className="flex items-center gap-2 text-white/70">We accept <CardLogos className="h-7" /> and cash</p>
          </div>
        </div>
      </footer>
    </motion.div>
  )
}
