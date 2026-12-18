import { animate, motion, useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Globe, LayoutDashboard, Bike, ShoppingBag } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { ymd } from '../../../data/catalog.js'
import { dailySales } from '../../../lib/reports.js'
import ProductImage from '../../../components/product/ProductImage.jsx'
import { lkr, cls } from '../../../lib/format.js'

const ease = [0.22, 1, 0.36, 1]

// Counts up to a number once the element scrolls into view.
function CountUp({ value, format = n => n }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '-40px' })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); return }
    const c = animate(0, value, { duration: 1.4, ease, onUpdate: setN })
    return () => c.stop()
  }, [seen, value])
  return <span ref={ref} className="tnum">{format(n)}</span>
}

// The tile frame: the whole tile is one button, it lifts a little under the pointer.
function Tile({ onClick, className, children, label, disabled }) {
  return (
    <motion.button type="button" onClick={onClick} aria-label={label} aria-disabled={disabled || undefined}
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .6, ease }}
      whileHover={disabled ? undefined : { y: -4 }}
      className={cls('group relative flex flex-col overflow-hidden rounded-[28px] p-6 text-left outline-none transition-shadow focus-visible:ring-4 focus-visible:ring-[#f2d022] sm:p-7', className)}>
      {children}
    </motion.button>
  )
}

function Go({ children, tone = 'sun' }) {
  return (
    <span className={cls('mt-auto inline-flex items-center gap-2 self-start rounded-full px-4 py-2.5 text-sm font-bold transition group-hover:gap-3',
      tone === 'sun' ? 'bg-[#f2d022] text-[#1b1f33]' : tone === 'navy' ? 'bg-[#0d1840] text-white' : 'bg-[#344a92] text-white')}>
      {children} <ArrowUpRight size={16} />
    </span>
  )
}

// Mini sales chart for the dashboard tile: the last 10 days, drawn as a line that grows in.
function Spark({ points }) {
  const max = Math.max(...points, 1), w = 260, h = 70
  const xy = points.map((v, i) => [i / (points.length - 1) * w, h - 6 - v / max * (h - 14)])
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-20 w-full" aria-hidden="true" preserveAspectRatio="none">
      <defs><linearGradient id="spark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#344a92" stopOpacity=".28" /><stop offset="1" stopColor="#344a92" stopOpacity="0" /></linearGradient></defs>
      <motion.path d={`${line} L${w} ${h} L0 ${h} Z`} fill="url(#spark)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: .6, duration: .6 }} />
      <motion.path d={line} fill="none" stroke="#344a92" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease }} />
      <motion.circle cx={xy.at(-1)[0]} cy={xy.at(-1)[1]} r="4.5" fill="#f2d022" stroke="#344a92" strokeWidth="2"
        initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 1.2, type: 'spring' }} />
    </svg>
  )
}

// A small phone with a rider's route: the dot rides from the shop to three stops.
function RiderPhone() {
  const route = 'M18 112 C 40 96 30 78 52 70 S 86 66 84 46 S 104 20 122 18'
  return (
    <div className="relative mx-auto h-40 w-[150px] rounded-[22px] bg-[#0d1840] p-2 shadow-[0_20px_40px_-20px_rgba(13,24,64,.7)]">
      <div className="relative h-full overflow-hidden rounded-[16px] bg-[#eef3fc]">
        <svg viewBox="0 0 140 130" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M0 40 H140 M0 90 H140 M45 0 V130 M100 0 V130" stroke="#d5def3" strokeWidth="6" />
          <path d={route} fill="none" stroke="#344a92" strokeWidth="2.5" strokeDasharray="3 5" strokeLinecap="round" />
          {[[52, 70], [84, 46], [122, 18]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#f2d022" stroke="#0d1840" strokeWidth="1.5" />)}
          <rect x="11" y="105" width="14" height="14" rx="4" fill="#0d1840" />
          <circle r="5.5" fill="#344a92" stroke="#fff" strokeWidth="2">
            <animateMotion dur="5s" repeatCount="indefinite" path={route} />
          </circle>
        </svg>
        <span className="absolute inset-x-2 bottom-2 rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-[#0d1840] shadow">3 stops · Rs 9,350</span>
      </div>
    </div>
  )
}

// "Where do you want to go?": the four ways into the system, as one grid of tiles.
export default function Portals({ onOpen, onSoon }) {
  const { products, orders } = useStore()
  const today = ymd(new Date())
  const todays = orders.filter(o => ymd(new Date(o.createdAt)) === today && o.status !== 'Cancelled')
  const sales = todays.reduce((s, o) => s + o.total, 0)
  const trend = dailySales(orders, ymd(new Date(Date.now() - 9 * 864e5)), today).map(d => d.revenue)
  const pics = products.filter(p => p.active).slice(0, 4)
  const active = products.filter(p => p.active).length

  return (
    <section id="land-start" className="relative z-10 mx-auto -mt-16 max-w-[1200px] px-5 sm:-mt-24">
      <div className="grid gap-4 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
        {/* Online shop: the main way in */}
        <Tile onClick={() => onOpen('')} label="Open the online shop" className="min-h-[320px] bg-[linear-gradient(140deg,#0d1840,#25388a_60%,#344a92)] text-white shadow-[0_30px_70px_-30px_rgba(13,24,64,.7)] lg:col-span-6 lg:row-span-2 lg:min-h-[460px]">
          <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-white/10" />
          <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-56 rounded-full border border-white/10" />
          <span className="grid size-12 place-items-center rounded-2xl bg-[#f2d022] text-[#1b1f33]"><ShoppingBag size={22} /></span>
          <span className="mt-6 font-display text-4xl font-extrabold leading-tight sm:text-5xl">Online shop</span>
          <span className="mt-3 max-w-[38ch] text-lg text-white/75">Order today’s fish, cleaned and cut the way you like, with delivery in a time slot you choose.</span>
          <span className="mt-8 flex items-center">
            {pics.map((p, i) => (
              <motion.span key={p.id} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: .3 + i * .08, ease }}
                className="-ml-3 block size-16 overflow-hidden rounded-full ring-4 ring-[#25388a] first:ml-0 sm:size-20"><ProductImage p={p} /></motion.span>
            ))}
            <span className="-ml-3 grid size-16 place-items-center rounded-full bg-white/10 text-sm font-bold ring-4 ring-[#25388a] backdrop-blur sm:size-20">+{Math.max(active - pics.length, 0)}</span>
          </span>
          <span className="mb-8 mt-8 grid grid-cols-3 gap-2 sm:gap-3">
            {[[active, 'kinds of fish today'], ['3 hr', 'delivery slots'], ['Free', 'cleaning']].map(([v, l]) => (
              <span key={l} className="rounded-2xl bg-white/8 p-3 ring-1 ring-white/10">
                <span className="block font-display text-2xl font-extrabold text-[#f2d022]">{v}</span>
                <span className="text-xs text-white/65">{l}</span>
              </span>
            ))}
          </span>
          <Go>Start shopping</Go>
        </Tile>

        {/* Admin dashboard */}
        <Tile onClick={() => onOpen('admin')} label="Open the admin dashboard" className="min-h-[220px] bg-[var(--l-card)] ring-1 ring-[var(--l-line)] shadow-[0_24px_60px_-34px_rgba(13,24,64,.45)] lg:col-span-6">
          <span className="flex items-start justify-between gap-4">
            <span>
              <span className="flex items-center gap-2 text-sm font-bold text-[var(--l-muted)]"><LayoutDashboard size={16} /> Admin dashboard</span>
              <span className="mt-2 block font-display text-3xl font-extrabold text-[var(--l-head)]"><CountUp value={sales} format={lkr} /></span>
              <span className="text-sm text-[var(--l-muted)]">sales today from {todays.length} orders</span>
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-[var(--l-chip)] px-3 py-1 text-xs font-bold text-[var(--l-head)]"><span className="size-2 animate-pulse rounded-full bg-emerald-500" /> Live</span>
          </span>
          <span className="my-4 block"><Spark points={trend} /></span>
          <Go tone="royal">Open dashboard</Go>
        </Tile>

        {/* Rider app */}
        <Tile onClick={() => onOpen('rider')} label="Open the rider app" className="min-h-[220px] bg-[#f2d022] text-[#1b1f33] lg:col-span-3">
          <span className="flex items-center gap-2 text-sm font-bold"><Bike size={16} /> Rider app</span>
          <span className="mt-1 text-sm text-[#1b1f33]/70">Trips, stops and cash to collect.</span>
          <span className="my-4 block"><RiderPhone /></span>
          <Go tone="navy">Open rider app</Go>
        </Tile>

        {/* Company website: not built yet */}
        <Tile onClick={onSoon} disabled label="Company website, coming soon" className="min-h-[220px] border-2 border-dashed border-[var(--l-line)] bg-transparent lg:col-span-3">
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-[var(--l-muted)]"><Globe size={16} /> Company website</span>
            <span className="rounded-full bg-[var(--l-chip)] px-2.5 py-1 text-xs font-bold text-[var(--l-head)]">Coming soon</span>
          </span>
          <span className="mt-4 font-display text-2xl font-extrabold leading-tight text-[var(--l-head)]">Sirilak Store, Super and Sea Food in one place</span>
          <span className="mt-2 text-sm text-[var(--l-muted)]">Our story, both stores, careers and news. We’re building it next.</span>
        </Tile>
      </div>
    </section>
  )
}
