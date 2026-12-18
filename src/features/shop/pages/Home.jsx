import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { ChevronRight, Flame, Zap, Plus, Check } from 'lucide-react'
import FishArt from '../../../components/brand/FishArt.jsx'
import ProductImage, { photoFor } from '../../../components/product/ProductImage.jsx'
import { CATEGORIES, CUTS, priceAfterDiscount } from '../../../data/catalog.js'
import { useStore } from '../../../lib/store.jsx'
import { go } from '../../../app/router.js'
import { cls, lkr } from '../../../lib/format.js'
import { Hero, PromiseBar, DeliveryPicker } from '../components/Shop.jsx'
import { Catalogue } from './ShopAll.jsx'

const ease = [0.22, 1, 0.36, 1]
const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: .6, ease } }

const CAT_PHOTO = { deals: 'kiri-isso', fish: 'thora', prawns: 'karawadu-isso', crab: 'kalapu-kakuluwo', squid: 'dallo', frozen: 'frozen-isso' }

function useUntilMidnight() {
  const calc = () => { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); return Math.max(0, Math.floor((m - n) / 1000)) }
  const [s, setS] = useState(calc)
  useEffect(() => { const t = setInterval(() => setS(calc()), 1000); return () => clearInterval(t) }, [])
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0'))
}

// Small product tile for the compact offer and trending rows
function MiniTile({ p, i, rank }) {
  const { addToCart, setFlyer, toast } = useStore()
  const [added, setAdded] = useState(false)
  const cut = p.cuts.includes('cleaned') ? 'cleaned' : p.cuts[0]
  const add = e => {
    e.stopPropagation()
    addToCart(p.id, cut, 1)
    const r = e.currentTarget.getBoundingClientRect()
    setFlyer({ x: r.left + r.width / 2, y: r.top + r.height / 2, img: photoFor(p), key: Date.now() })
    setAdded(true); setTimeout(() => setAdded(false), 1200)
    toast(`${p.name}, 1 kg ${CUTS[cut].label.toLowerCase()}, added to cart`)
  }
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06, ease }}
      onClick={() => go(`p-${p.id}`)} className="group w-[140px] shrink-0 cursor-pointer sm:w-[150px]">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-ice">
        <div className="size-full transition-transform duration-500 group-hover:scale-110"><ProductImage p={p} /></div>
        {p.discount > 0 && <span className="absolute left-0 top-2 rounded-r-full bg-[#d92d20] px-2 py-0.5 text-xs font-extrabold text-white">-{p.discount}%</span>}
        {rank && <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-[#0d1840]/85 text-xs font-extrabold text-sun backdrop-blur">{rank}</span>}
        <motion.button whileTap={{ scale: .85 }} onClick={add} aria-label={`Add 1 kg ${p.name} to cart`}
          className={cls('absolute bottom-2 right-2 grid size-9 place-items-center rounded-full shadow-lg transition-colors', added ? 'bg-ok text-white' : 'bg-white text-[#0d1840] hover:bg-sun')}>
          {added ? <Check size={16} /> : <Plus size={17} />}
        </motion.button>
        {p.stockKg > 0 && p.stockKg < 5 && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-2 pb-1.5 pt-4 text-[11px] font-bold text-white">Only {p.stockKg} kg left</span>}
      </div>
      <p className="mt-2 truncate text-sm font-semibold">{p.name}</p>
      <p className="flex items-baseline gap-1.5">
        <span className={cls('tnum font-extrabold', p.discount > 0 && 'text-[#d92d20] dark:text-bad')}>{lkr(priceAfterDiscount(p))}</span>
        {p.discount > 0 && <span className="tnum text-xs text-muted line-through">{lkr(p.pricePerKg)}</span>}
      </p>
    </motion.div>
  )
}

// A moving belt of tiles: loops forever, pauses on hover or touch, and stands still for reduced motion.
function Belt({ items, render, speed = 4.5, reverse }) {
  const loop = items.length < 6 ? [...items, ...items] : items
  return (
    <div className="belt-mask group/belt relative overflow-hidden py-4">
      <div className={cls('belt flex w-max gap-4 px-2 group-hover/belt:[animation-play-state:paused] group-active/belt:[animation-play-state:paused]', reverse && 'belt-rev')} style={{ animationDuration: `${loop.length * speed}s` }}>
        {[...loop, ...loop].map((p, k) => <div key={k} aria-hidden={k >= loop.length || undefined}>{render(p, k % loop.length)}</div>)}
      </div>
    </div>
  )
}

function Panel({ icon: Icon, title, tone, right, href, children }) {
  return (
    <motion.section {...fadeUp} className="overflow-hidden rounded-3xl border border-line bg-raised">
      <div className={cls('flex items-center justify-between gap-3 px-4 py-3 sm:px-5', tone)}>
        <h2 className="flex items-center gap-2 font-sans text-lg font-extrabold"><Icon size={19} className="shrink-0" />{title}</h2>
        <span className="flex items-center gap-3">{right}<a href={href} className="inline-flex items-center text-sm font-bold opacity-90 hover:opacity-100">All <ChevronRight size={16} /></a></span>
      </div>
      {children}
    </motion.section>
  )
}

export default function Home() {
  const { products, orders } = useStore()
  const active = products.filter(p => p.active)
  const offers = active.filter(p => p.discount > 0).sort((a, b) => b.discount - a.discount)
  const trending = useMemo(() => {
    const kg = {}
    const since = Date.now() - 14 * 864e5
    for (const o of orders) if (o.status !== 'Cancelled' && new Date(o.createdAt) >= since) for (const x of o.items) kg[x.productId] = (kg[x.productId] || 0) + x.weight
    return active.filter(p => kg[p.id]).sort((a, b) => kg[b.id] - kg[a.id])
      .slice(0, 8)
  }, [orders, products]) // eslint-disable-line
  const [h, m, s] = useUntilMidnight()
  const [cat, setCat] = useState('all')

  return (
    <>
      <Hero />
      <PromiseBar />

      {/* round category shortcuts */}
      <nav aria-label="Categories" className="no-scrollbar mx-auto mt-6 flex max-w-[1440px] gap-4 overflow-x-auto px-4 sm:justify-between">
        {CATEGORIES.filter(c => CAT_PHOTO[c.id]).map((c, i) => {
          const p = products.find(x => x.id === CAT_PHOTO[c.id])
          return (
            <motion.a key={c.id} href={`#shop-${c.id}`} initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .2 + i * .06, type: 'spring', stiffness: 260, damping: 18 }}
              className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-28">
              <span className="relative block size-16 overflow-hidden rounded-full ring-2 ring-line transition group-hover:ring-4 group-hover:ring-sun sm:size-24">
                {p && <span className="block size-full transition-transform duration-500 group-hover:scale-110"><ProductImage p={p} /></span>}
                {c.id === 'deals' && <span className="absolute inset-0 grid place-items-center bg-[#d92d20]/70 text-sm font-extrabold text-white">SALE</span>}
              </span>
              <span className="text-sm font-semibold">{c.label}</span>
            </motion.a>
          )
        })}
      </nav>

      <section className="mx-auto mt-6 max-w-[1440px] px-4">
        <div className="grid gap-5 rounded-3xl border border-line bg-raised p-4 sm:p-5 md:grid-cols-[1fr_1.7fr] md:items-center">
          <div>
            <h2 className="font-sans text-lg font-extrabold">Where and when?</h2>
            <p className="text-sm text-muted">Pick your area and slot first. We show the delivery fee before you shop.</p>
          </div>
          <DeliveryPicker compact />
        </div>
      </section>

      <div className="mx-auto mt-6 grid max-w-[1440px] gap-5 px-4 lg:grid-cols-2">
        {offers.length > 0 && (
          <Panel icon={Zap} title="Today’s offers" href="#shop-deals" tone="bg-[#d92d20] text-white"
            right={<span className="tnum hidden items-center gap-1 text-sm font-bold sm:flex" aria-label={`Ends in ${h} hours ${m} minutes`}>Ends in {[h, m, s].map((v, k) => <span key={k} className="flex items-center gap-1"><span className="rounded-md bg-white px-1.5 py-0.5 text-[#d92d20]">{v}</span>{k < 2 && ':'}</span>)}</span>}>
            <Belt items={offers} render={(p, i) => <MiniTile p={p} i={0} key={i} />} />
          </Panel>
        )}
        {trending.length > 0 && (
          <Panel icon={Flame} title="Popular this week" href="#shop" tone="bg-[#0d1840] text-white" right={<span className="hidden text-sm text-white/70 sm:inline">Most ordered</span>}>
            <Belt items={trending} reverse render={(p, i) => <MiniTile p={p} i={0} rank={trending.indexOf(p) + 1} key={i} />} />
          </Panel>
        )}
      </div>

      <Catalogue cat={cat} setCat={setCat} embedded />

      <section className="mx-auto mt-14 max-w-[1440px] px-4">
        <h2 className="text-3xl font-extrabold">Cooking tonight?</h2>
        <p className="mt-1 text-muted">Our cutters know what each dish needs. Start from the dish.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Ambul thiyal', 'Balaya, cubes', 'balaya', 'tuna', ['#3d5a80', '#98c1d9']],
            ['Jaffna crab curry', 'Kakuluwo, cleaned and halved', 'kalapu-kakuluwo', 'crab', ['#9c6644', '#e6ccb2']],
            ['Devilled fish', 'Thalapath, cubes', 'thalapath', 'bill', ['#1d3557', '#a8dadc']],
            ['Fried Thora slices', 'Thora, steaks', 'thora', 'long', ['#5c7c8a', '#d9e4ea']],
          ].map(([dish, cut, id, art, hue], i) => (
            <motion.a key={dish} href={`#p-${id}`} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * .06 }} whileHover={{ y: -4 }}
              className="group flex items-center gap-4 rounded-3xl border border-line bg-raised p-4 hover:border-royal">
              <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-ice"><FishArt kind={art} hue={hue} className="w-16 transition-transform group-hover:scale-110" /></span>
              <span><span className="block text-lg font-bold leading-tight">{dish}</span><span className="text-sm text-muted">{cut}</span></span>
            </motion.a>
          ))}
        </div>
      </section>
    </>
  )
}
