import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { CATEGORIES, priceAfterDiscount } from '../../../data/catalog.js'
import { useStore } from '../../../lib/store.jsx'
import { go } from '../../../app/router.js'
import { cls } from '../../../lib/format.js'
import { ProductCard } from '../components/Shop.jsx'
import { Input, Select } from '../../../components/ui/UI.jsx'

// The full catalogue page (#shop, #shop-prawns ...)
export default function ShopAll({ cat: catProp = 'all', q }) {
  const cat = CATEGORIES.some(c => c.id === catProp) ? catProp : 'all'
  return <Catalogue key={q || ''} q0={q} cat={cat} setCat={c => go(c === 'all' ? 'shop' : `shop-${c}`)} />
}

// Every item, with search, sort and category filters. Used on the shop page and the home page.
export function Catalogue({ cat, setCat, embedded, q0 = '' }) {
  const { products } = useStore()
  const [q, setQ] = useState(q0)
  const [sort, setSort] = useState('popular')
  const list = useMemo(() => {
    let l = products.filter(p => p.active && (cat === 'all' || (cat === 'deals' ? p.discount > 0 : p.category === cat)) && `${p.name} ${p.en}`.toLowerCase().includes(q.toLowerCase()))
    if (sort === 'low') l = [...l].sort((a, b) => priceAfterDiscount(a) - priceAfterDiscount(b))
    if (sort === 'high') l = [...l].sort((a, b) => priceAfterDiscount(b) - priceAfterDiscount(a))
    if (sort === 'deals') l = [...l].sort((a, b) => (b.discount || 0) - (a.discount || 0))
    return l
  }, [cat, q, sort, products])

  return (
    <section id="catch" className={cls('mx-auto max-w-[1440px] scroll-mt-24 px-4 pb-6', embedded ? 'pt-12' : 'pt-10')}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {embedded ? <h2 className="text-3xl font-extrabold sm:text-4xl">All seafood</h2> : <h1 className="text-4xl font-extrabold sm:text-5xl">All seafood</h1>}
          <p className="mt-1 text-muted">Prices are per kg before cleaning. Choose your cut on the next page.</p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search Thora, prawns..." aria-label="Search fish" className="pl-11" />
          </div>
          <div className="w-40 shrink-0"><Select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
            <option value="popular">Popular</option>
            <option value="deals">Best deals</option>
            <option value="low">Price, low</option>
            <option value="high">Price, high</option>
          </Select></div>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1">
        {CATEGORIES.map(c => (
          <button key={c.id} onClick={() => setCat(c.id)} className={cls('relative h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition-colors', cat === c.id ? 'border-transparent text-on-royal' : 'border-line text-muted hover:text-ink')}>
            {cat === c.id && <motion.span layoutId={embedded ? "cat-pill-home" : "cat-pill"} className="absolute inset-0 rounded-full bg-royal" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
            <span className="relative">{c.label}</span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted">{list.length} {list.length === 1 ? 'item' : 'items'}</p>
      <motion.div layout className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && <p className="py-16 text-center text-muted">Nothing matches “{q}”. Try another name, like Balaya or Isso.</p>}
    </section>
  )
}
