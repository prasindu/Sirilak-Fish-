import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { ArrowLeft, Fish, Snowflake, Thermometer, Minus, Plus, ShoppingBag, Check, Scale } from 'lucide-react'
import { CUTS, WEIGHTS, cutYield, lineItem, priceAfterDiscount } from '../../../data/catalog.js'
import { useStore } from '../../../lib/store.jsx'
import { go } from '../../../app/router.js'
import { lkr, kg, cls } from '../../../lib/format.js'
import ProductImage, { photoFor } from '../../../components/product/ProductImage.jsx'
import { Badge, Button } from '../../../components/ui/UI.jsx'
import { ProductCard } from '../components/Shop.jsx'

export default function Product({ id }) {
  const { addToCart, setCartOpen, toast, productById, products, setFlyer } = useStore()
  const p = productById[id]
  const [cut, setCut] = useState(() => p ? (p.cuts.includes('cleaned') ? 'cleaned' : p.cuts[0]) : null)
  const [weight, setWeight] = useState(1)
  const [added, setAdded] = useState(false)
  if (!p) return <div className="mx-auto max-w-[1280px] px-4 py-24 text-center"><p className="text-xl font-bold">We could not find that fish.</p><Button className="mt-6" onClick={() => go('')}>Back to the shop</Button></div>

  const line = lineItem(p, cut, weight)
  const related = products.filter(x => x.active && x.category === p.category && x.id !== p.id).slice(0, 4)
  const add = e => {
    addToCart(p.id, cut, weight)
    if (e?.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); setFlyer({ x: r.left + r.width / 2, y: r.top + r.height / 2, img: photoFor(p), key: Date.now() }) }
    setAdded(true); setTimeout(() => setAdded(false), 1600)
    toast(`${kg(weight)} ${p.name} added to cart`)
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-6">
      <button onClick={() => history.length > 1 ? history.back() : go('')} className="-ml-2 inline-flex h-11 items-center gap-2 rounded-full px-3 font-semibold text-muted hover:bg-surface hover:text-ink"><ArrowLeft size={18} /> Back</button>
      <div className="mt-2 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .6, ease: [0.22, 1, 0.36, 1] }}
          className="relative aspect-square overflow-hidden rounded-[2rem] bg-ice shadow-[0_40px_80px_-40px_rgba(13,24,64,.5)] lg:sticky lg:top-24 lg:self-start">
          <motion.div className="h-full w-full" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <ProductImage p={p} artClass="w-[82%] drop-shadow-xl" />
          </motion.div>
          {p.discount > 0 && <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: -8 }} transition={{ delay: .4, type: 'spring', stiffness: 260, damping: 12 }} className="absolute right-5 top-5 grid size-20 place-items-center rounded-full bg-[#d92d20] text-xl font-extrabold text-white shadow-xl">-{p.discount}%</motion.span>}
        </motion.div>

        <div>
          <div className="flex flex-wrap gap-2">
            {p.state === 'frozen' ? <Badge tone="frozen"><Snowflake size={12} /> Frozen</Badge> : <Badge tone="ok">Fresh, never frozen</Badge>}
            {p.badge && <Badge tone="sun">{p.badge}</Badge>}
            {p.stockKg > 0 && p.stockKg < 5 && <Badge tone="warn">Only {p.stockKg} kg left</Badge>}
          </div>
          <h1 className="mt-3 text-5xl font-extrabold leading-none">{p.name}</h1>
          <p className="mt-2 text-xl text-muted">{p.en}</p>
          <p className="mt-4 text-lg">{p.desc}</p>

          <dl className="mt-6 grid grid-cols-3 gap-2">
            {[[Scale, 'Sold by', 'Weight, per kg'], [Fish, 'Type', p.state === 'frozen' ? 'Frozen' : 'Fresh'], [Thermometer, 'Kept at', p.state === 'frozen' ? '-18 °C' : '0 to 2 °C']].map(([Icon, k, v]) => (
              <div key={k} className="rounded-2xl bg-surface p-3">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted"><Icon size={14} className="text-royal" /> {k}</dt>
                <dd className="mt-1 font-bold leading-tight">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <h2 className="font-sans text-lg font-bold">How should we cut it?</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {p.cuts.map(c => {
                const on = cut === c
                return (
                  <button key={c} onClick={() => setCut(c)} aria-pressed={on}
                    className={cls('relative rounded-2xl border p-4 text-left transition', on ? 'border-royal bg-ice' : 'border-line hover:border-royal/60')}>
                    {on && <motion.span layoutId="cut-ring" className="absolute inset-0 rounded-2xl ring-2 ring-royal" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-bold">{CUTS[c].label}</span>
                      <span className="text-xs font-semibold text-muted">{CUTS[c].fee && !p.fixedYield ? `+${lkr(CUTS[c].fee)}/kg` : 'Free'}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{CUTS[c].note}</span>
                    <span className="mt-2 block text-xs font-semibold text-royal">About {Math.round(cutYield(p, c) * 100)}% left after cleaning</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-sans text-lg font-bold">How much?</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {WEIGHTS.map(w => (
                <button key={w} onClick={() => setWeight(w)} className={cls('h-11 min-w-16 rounded-full border px-4 font-semibold transition', weight === w ? 'border-royal bg-royal text-on-royal' : 'border-line hover:border-royal')}>{kg(w)}</button>
              ))}
              <div className="ml-auto flex items-center rounded-full border border-line">
                <button className="grid size-11 place-items-center rounded-full hover:bg-surface" onClick={() => setWeight(w => Math.max(0.5, +(w - 0.5).toFixed(1)))} aria-label="Less"><Minus size={16} /></button>
                <span className="tnum w-16 text-center font-bold">{kg(weight)}</span>
                <button className="grid size-11 place-items-center rounded-full hover:bg-surface" onClick={() => setWeight(w => Math.min(p.stockKg, +(w + 0.5).toFixed(1)))} aria-label="More"><Plus size={16} /></button>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-3xl border border-line bg-raised p-5 shadow-[0_24px_60px_-36px_rgba(20,28,58,.5)]">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted">You pay</p>
                <AnimatePresence mode="popLayout">
                  <motion.p key={line.lineTotal} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="tnum text-3xl font-extrabold">{lkr(line.lineTotal)}</motion.p>
                </AnimatePresence>
                <p className="text-xs text-muted">{p.discount > 0 && <span className="mr-1 line-through">{lkr(p.pricePerKg)}</span>}{lkr(priceAfterDiscount(p))}/kg{line.cutFee ? ` + ${lkr(line.cutFee)}/kg cutting` : ''}</p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-sm text-muted"><Scale size={14} /> You receive about</p>
                <AnimatePresence mode="popLayout">
                  <motion.p key={line.netWeight} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="tnum text-3xl font-extrabold text-royal">{kg(line.netWeight)}</motion.p>
                </AnimatePresence>
                <p className="text-xs text-muted">net, after cleaning</p>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <Button size="lg" className="flex-1" onClick={add}>
                <AnimatePresence mode="wait" initial={false}>
                  {added
                    ? <motion.span key="a" initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2"><Check size={20} /> Added</motion.span>
                    : <motion.span key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2"><ShoppingBag size={20} /> Add to cart</motion.span>}
                </AnimatePresence>
              </Button>
              <Button size="lg" variant="sun" onClick={() => { add(); setCartOpen(true) }}>Buy now</Button>
            </div>
            <p className="mt-3 text-center text-xs text-muted">Net weight is an estimate. We weigh again after cutting.</p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-3xl font-extrabold">You may also like</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r, i) => <ProductCard key={r.id} p={r} i={i} />)}
          </div>
        </section>
      )}
    </div>
  )
}
