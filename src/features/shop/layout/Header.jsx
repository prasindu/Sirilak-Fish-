import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Home, MapPin, PackageSearch, Search, ShoppingBag, Store, X, UserRound } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { go } from '../../../app/router.js'
import { lkr, cls } from '../../../lib/format.js'
import { AREAS, CATEGORIES, FREE_DELIVERY_OVER, priceAfterDiscount, upcomingSlots } from '../../../data/catalog.js'
import ProductImage from '../../../components/product/ProductImage.jsx'
import Logo from '../../../components/brand/Logo.jsx'
import { DeliveryPicker } from '../components/Shop.jsx'
import { ThemePicker, useWhiteLogo } from './Layout.jsx'

// Search with instant results. Arrow keys move through them, Enter opens one (or the full results page).
export function SearchBox({ className = '', autoFocus, onDone }) {
  const { products } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [i, setI] = useState(-1)
  const box = useRef(null)
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return []
    return products.filter(p => p.active && `${p.name} ${p.en} ${p.category}`.toLowerCase().includes(t)).slice(0, 6)
  }, [q, products])
  useEffect(() => {
    const off = e => { if (!box.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [])
  const pick = p => { setOpen(false); setQ(''); go('p-' + p.id); onDone?.() }
  const all = () => { if (!q.trim()) return; setOpen(false); go('search-' + encodeURIComponent(q.trim())); onDone?.() }
  const key = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(x + 1, hits.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(x - 1, -1)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (i >= 0 && hits[i]) pick(hits[i]); else all() }
    else if (e.key === 'Escape') setOpen(false)
  }
  return (
    <div ref={box} className={cls('relative', className)} role="combobox" aria-expanded={open && hits.length > 0} aria-haspopup="listbox">
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input value={q} autoFocus={autoFocus} onChange={e => { setQ(e.target.value); setOpen(true); setI(-1) }} onFocus={() => setOpen(true)} onKeyDown={key}
        placeholder="Search Thora, prawns, crab…" aria-label="Search the shop" aria-controls="search-list"
        className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-10 text-[15px] text-ink outline-none transition placeholder:text-muted/80 focus:border-royal focus:bg-raised focus:ring-4 focus:ring-royal/15" />
      {q && <button onClick={() => { setQ(''); setOpen(false) }} aria-label="Clear search" className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface"><X size={16} /></button>}
      <AnimatePresence>
        {open && q.trim() && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .15 }}
            className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-3xl border border-line bg-raised shadow-[0_30px_60px_-30px_rgba(13,24,64,.45)]">
            {hits.length ? (
              <ul id="search-list" role="listbox" className="p-2">
                {hits.map((p, k) => (
                  <li key={p.id} role="option" aria-selected={k === i}>
                    <button onMouseEnter={() => setI(k)} onClick={() => pick(p)} className={cls('flex w-full items-center gap-3 rounded-2xl p-2 text-left', k === i && 'bg-surface')}>
                      <span className="block size-12 shrink-0 overflow-hidden rounded-xl"><ProductImage p={p} /></span>
                      <span className="min-w-0 flex-1"><span className="block font-semibold">{p.name}</span><span className="text-sm text-muted">{p.en}</span></span>
                      <span className="tnum text-sm font-bold">{lkr(priceAfterDiscount(p))}<span className="font-normal text-muted">/kg</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="p-5 text-sm text-muted">No fish called “{q}”. Try Thora, Isso or Kakuluwo.</p>}
            {hits.length > 0 && <button onClick={all} className="w-full border-t border-line px-5 py-3 text-left text-sm font-bold text-royal hover:bg-surface">See all results for “{q.trim()}”</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// "Deliver to" chip: shows the area and the next free slot, opens the picker.
function DeliveryChip({ light }) {
  const { delivery } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const off = e => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [])
  const area = AREAS.find(a => a.id === delivery.area)
  const slot = upcomingSlots().find(s => s.id === delivery.slot) || upcomingSlots().find(s => s.open && !s.full)
  return (
    <div ref={ref} className="relative hidden shrink-0 lg:block">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open}
        className={cls('flex items-center gap-2 rounded-2xl px-3 py-1.5 text-left transition', light ? 'hover:bg-white/10' : 'hover:bg-surface')}>
        <MapPin size={18} className={light ? 'text-sun' : 'text-royal'} />
        <span className="leading-tight">
          <span className={cls('block text-[11px] font-semibold', light ? 'text-white/65' : 'text-muted')}>Deliver to</span>
          <span className="flex items-center gap-1 text-sm font-bold">{area ? area.name.split(' and ')[0] : 'Choose area'} <ChevronDown size={14} /></span>
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .15 }}
            className="absolute left-0 top-[calc(100%+10px)] z-50 w-[360px] rounded-3xl border border-line bg-raised p-4 text-ink shadow-[0_30px_60px_-30px_rgba(13,24,64,.45)]">
            {slot && <p className="mb-3 text-sm text-muted">Next free slot: <span className="font-bold text-ink">{slot.dayLabel}, {slot.time}</span></p>}
            <DeliveryPicker compact />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CartButton({ big }) {
  const { cartLines, subtotal, setCartOpen } = useStore()
  const count = cartLines.length
  return (
    <button data-cart onClick={() => setCartOpen(true)} aria-label={`Cart, ${count} items, ${lkr(subtotal)}`}
      className={cls('relative flex items-center gap-2 rounded-full transition', big ? 'h-12 whitespace-nowrap bg-royal pl-4 pr-5 font-bold text-on-royal hover:brightness-110' : 'grid size-11 place-items-center hover:bg-surface')}>
      <ShoppingBag size={big ? 19 : 21} />
      {big && <span className="tnum text-sm">{count ? lkr(subtotal) : 'Cart'}</span>}
      <AnimatePresence>
        {count > 0 && (
          <motion.span key={count} initial={{ scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .4, opacity: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 18 }}
            className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-[11px] font-bold text-on-sun ring-2 ring-bg">{count}</motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

// The shop header: logo, where we deliver, search, and the cart. Categories sit on a second row.
export function Header({ route }) {
  const { resolvedSkin, subtotal } = useStore()
  const brand = resolvedSkin === 'brand'
  const white = useWhiteLogo() || brand
  const left = FREE_DELIVERY_OVER - subtotal
  const catOf = route === 'shop' ? 'all' : route.startsWith('shop-') ? route.slice(5) : null
  return (
    <>
      <div className={cls('text-[13px]', brand ? 'bg-sun text-on-sun' : 'bg-navy text-white')}>
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2">
          <p className="truncate">
            {subtotal > 0 && left > 0 ? <>Add <span className="font-bold text-sun">{lkr(left)}</span> more for free delivery</>
              : subtotal > 0 ? <span className="font-bold text-sun">You’ve got free delivery</span>
                : <><span className="font-semibold">Order by 1 PM</span> for delivery from 4 PM today · Free delivery over {lkr(FREE_DELIVERY_OVER)}</>}
          </p>
          <a href="#start" className="hidden shrink-0 items-center gap-1.5 font-semibold underline-offset-4 hover:underline sm:inline-flex"><Store size={14} /> Start page</a>
        </div>
      </div>
      <header className={cls('sticky top-0 z-30 border-b backdrop-blur-xl', brand ? 'border-transparent bg-royal/95 text-white' : 'border-line bg-bg/90')}>
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-3 px-4">
          <a href="#" onClick={e => { e.preventDefault(); go('') }} className="shrink-0" aria-label="Sirilak Sea Food home">
            <Logo white={white} markClass="h-9 sm:h-10" seaClass="h-4 sm:h-[18px]" />
          </a>
          <DeliveryChip light={brand} />
          <SearchBox className="mx-auto hidden w-full max-w-[520px] min-w-0 flex-1 md:block" />
          <div className={cls('ml-auto flex items-center gap-1 md:ml-0', brand && '[&>button]:text-white')}>
            <a href="#track" className={cls('hidden h-11 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold xl:inline-flex', brand ? 'text-white/85 hover:bg-white/10' : 'text-muted hover:bg-surface hover:text-ink')}><PackageSearch size={18} /> Track order</a>
            <AccountButton light={brand} />
            <ThemePicker />
            <span className="hidden md:block"><CartButton big /></span>
            <span className="md:hidden"><CartButton /></span>
          </div>
        </div>
        {/* phones: search gets its own row */}
        <div className="px-4 pb-3 md:hidden"><SearchBox /></div>
        {/* categories */}
        <nav aria-label="Categories" className={cls('hidden border-t md:block', brand ? 'border-white/10' : 'border-line/70')}>
          <div className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-4 py-1.5">
            {[['', 'Home'], ...CATEGORIES.map(c => [c.id === 'all' ? 'shop' : `shop-${c.id}`, c.id === 'all' ? 'All seafood' : c.label]), ['about', 'How we source']].map(([r, l]) => {
              const on = route === r || (r.startsWith('shop') && catOf && r === (catOf === 'all' ? 'shop' : `shop-${catOf}`))
              return (
                <a key={r || 'home'} href={`#${r}`} className={cls('relative shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors', brand ? 'text-white/75 hover:text-white' : 'text-muted hover:text-ink', on && (brand ? '!text-white' : '!text-ink'), r === 'shop-deals' && !on && 'text-bad')}>
                  {on && <motion.span layoutId="cat-pill" className={cls('absolute inset-0 rounded-full', brand ? 'bg-white/15' : 'bg-surface')} transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <span className="relative">{l}</span>
                </a>
              )
            })}
          </div>
        </nav>
      </header>
    </>
  )
}

// Phones: the main places, always under the thumb.
// Sign in, or the signed-in customer's initials with a link to their account.
function AccountButton({ light }) {
  const { me } = useStore()
  const tone = light ? 'text-white/85 hover:bg-white/10' : 'text-muted hover:bg-surface hover:text-ink'
  if (!me) return <a href="#login" className={cls('hidden h-11 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold md:inline-flex', tone)}><UserRound size={18} /> Sign in</a>
  return (
    <a href="#account" aria-label={`Your account, ${me.name}`} className={cls('hidden h-11 items-center gap-2 whitespace-nowrap rounded-full pl-1.5 pr-3 text-sm font-semibold md:inline-flex', tone)}>
      <span className="grid size-8 place-items-center rounded-full bg-royal text-xs font-bold text-on-royal">{me.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
      <span className="hidden lg:inline">{me.name.split(' ')[0]}</span>
    </a>
  )
}

export function TabBar({ route }) {
  const { cartLines, setCartOpen, me } = useStore()
  const tabs = [['', 'Home', Home], ['shop', 'Shop', Store], ['track', 'Orders', PackageSearch], [me ? 'account' : 'login', me ? 'Account' : 'Sign in', UserRound]]
  const on = r => (r === '' ? route === '' : route === r || route.startsWith(r + '-'))
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-raised/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-1.5 backdrop-blur-xl md:hidden">
      {tabs.map(([r, l, Icon]) => (
        <a key={l} href={`#${r}`} aria-current={on(r) ? 'page' : undefined} className={cls('relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-bold', on(r) ? 'text-royal' : 'text-muted')}>
          {on(r) && <motion.span layoutId="tab-pill" className="absolute inset-x-3 inset-y-0 rounded-2xl bg-ice" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <Icon size={20} className="relative" /><span className="relative">{l}</span>
        </a>
      ))}
      <button data-cart onClick={() => setCartOpen(true)} className="relative flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-bold text-muted">
        <span className="relative"><ShoppingBag size={20} />{cartLines.length > 0 && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-sun px-1 text-[10px] text-on-sun">{cartLines.length}</span>}</span>
        Cart
      </button>
    </nav>
  )
}
