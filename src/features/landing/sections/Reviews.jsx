import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Star, PenLine, X, Check, ChevronDown, ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { REVIEWS, REVIEW_SUMMARY, SAMPLE_REVIEWS } from '../../../data/site.js'
import { AREAS } from '../../../data/catalog.js'
import { useStore } from '../../../lib/store.jsx'
import { cls } from '../../../lib/format.js'

// Reviews written on this page are kept in this browser only (demo).
const KEY = 'sirilak.v3.reviews'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const WORDS = ['', 'Poor', 'Not great', 'Okay', 'Good', 'Excellent']

function Stars({ n, size = 16 }) {
  return (
    <span className="flex gap-0.5 text-[#e0b400]" role="img" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, k) => <Star key={k} size={size} fill={k < Math.round(n) ? 'currentColor' : 'none'} strokeWidth={k < Math.round(n) ? 0 : 1.6} />)}
    </span>
  )
}

const initials = name => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()

function ReviewCard({ r, fresh }) {
  return (
    <motion.figure initial={fresh ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }}
      className={cls('flex w-[min(86vw,380px)] shrink-0 snap-start flex-col rounded-2xl bg-[var(--l-card)] p-7 ring-1 sm:p-8', fresh ? 'ring-2 ring-[#f2d022]' : 'ring-[var(--l-line)]')}>
      <Quote size={30} className="text-[#f2d022]" fill="currentColor" strokeWidth={0} aria-hidden="true" />
      <blockquote className="mt-5 flex-1 font-display text-[1.3rem] leading-[1.45] text-[var(--l-head)]">{r.text}</blockquote>
      <figcaption className="mt-8 flex items-center gap-3.5 border-t border-[var(--l-line)] pt-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--l-chip)] text-sm font-bold text-[var(--l-accent)]">{initials(r.name)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-[var(--l-head)]">{r.name}</span>
          <span className="block truncate text-sm text-[var(--l-muted)]">{r.area}</span>
        </span>
        <Stars n={r.stars} size={14} />
      </figcaption>
    </motion.figure>
  )
}

function WriteReview({ open, onClose, onPost, products }) {
  const [stars, setStars] = useState(0)
  const [hover, setHover] = useState(0)
  const [item, setItem] = useState('')
    const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [area, setArea] = useState(AREAS[0].name)
  const [tried, setTried] = useState(false)
  const box = useRef(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const on = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', on)
    setTimeout(() => box.current?.querySelector('button[data-star]')?.focus(), 60)
    return () => { window.removeEventListener('keydown', on); prev?.focus?.() }
  }, [open, onClose])

  const errors = { stars: !stars && 'Pick a star rating.', text: text.trim().length < 10 && 'Write at least a few words (10 letters).', name: !name.trim() && 'Add your name.' }
  const ok = !errors.stars && !errors.text && !errors.name
  const submit = e => {
    e.preventDefault(); setTried(true)
    if (!ok) return
    onPost({ stars, item, text: text.trim(), name: name.trim(), area, at: Date.now() })
    setStars(0); setItem(''); setText(''); setName(''); setTried(false)
  }
  const field = 'w-full rounded-xl border border-[var(--l-line)] bg-[var(--l-bg)] px-4 text-[var(--l-ink)] outline-none transition focus:border-[#344a92] focus:ring-4 focus:ring-[#344a92]/15'
  const shown = hover || stars

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#0a1028]/60 backdrop-blur-sm" onClick={onClose} />
          <motion.form ref={box} onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="rv-title"
            className="relative max-h-[94vh] w-full overflow-y-auto rounded-t-[2rem] bg-[var(--l-card)] p-6 text-[var(--l-ink)] shadow-2xl sm:max-w-lg sm:rounded-[2rem] sm:p-8"
            initial={{ y: 48, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 36, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="rv-title" className="text-2xl font-extrabold text-[var(--l-head)]">Write a review</h3>
                <p className="mt-1 text-[15px] text-[var(--l-muted)]">Tell other customers how your order went.</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="-m-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-[var(--l-chip)]"><X size={20} /></button>
            </div>

            <fieldset className="mt-6">
              <legend className="text-sm font-bold text-[var(--l-head)]">Your rating</legend>
              <div className="mt-2 flex items-center gap-4" onMouseLeave={() => setHover(0)}>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <motion.button key={n} type="button" data-star aria-label={`${n} star${n > 1 ? 's' : ''}, ${WORDS[n]}`} aria-pressed={stars === n}
                      onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={() => setStars(n)}
                      whileTap={{ scale: .8 }} className="grid size-11 place-items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#344a92]">
                      <Star size={32} className={n <= shown ? 'text-[#e0b400]' : 'text-[var(--l-line)]'} fill={n <= shown ? 'currentColor' : 'none'} strokeWidth={n <= shown ? 0 : 1.6} style={n <= shown ? {} : { color: 'var(--l-faint)' }} />
                    </motion.button>
                  ))}
                </div>
                <span className="text-sm font-semibold text-[var(--l-soft)]" aria-live="polite">{WORDS[shown]}</span>
              </div>
              {tried && errors.stars && <p className="mt-1 text-sm text-[#c2410c]">{errors.stars}</p>}
            </fieldset>

            <label className="mt-5 block">
              <span className="text-sm font-bold text-[var(--l-head)]">What did you buy? <span className="font-normal text-[var(--l-faint)]">(optional)</span></span>
              <span className="relative mt-2 block">
                <select value={item} onChange={e => setItem(e.target.value)} className={cls(field, 'h-12 appearance-none pr-10')}>
                  <option value="">Choose a fish</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.en})</option>)}
                </select>
                <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--l-faint)]" />
              </span>
            </label>


            <label className="mt-5 block">
              <span className="text-sm font-bold text-[var(--l-head)]">Your review</span>
              <textarea value={text} onChange={e => setText(e.target.value)} rows={4} maxLength={400} placeholder="How was the fish, the cutting and the delivery?"
                className={cls(field, 'mt-2 resize-none py-3 leading-relaxed')} aria-invalid={!!(tried && errors.text)} />
              <span className="mt-1 flex justify-between text-xs">
                <span className="text-[#c2410c]">{tried && errors.text}</span>
                <span className="text-[var(--l-faint)]">{text.length}/400</span>
              </span>
            </label>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-bold text-[var(--l-head)]">Your name</span>
                <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" className={cls(field, 'mt-2 h-12')} aria-invalid={!!(tried && errors.name)} />
                {tried && errors.name && <span className="mt-1 block text-sm text-[#c2410c]">{errors.name}</span>}
              </label>
              <label className="block">
                <span className="text-sm font-bold text-[var(--l-head)]">Your area</span>
                <span className="relative mt-2 block">
                  <select value={area} onChange={e => setArea(e.target.value)} className={cls(field, 'h-12 appearance-none pr-10')}>
                    {AREAS.map(a => <option key={a.id}>{a.name}</option>)}
                  </select>
                  <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--l-faint)]" />
                </span>
              </label>
            </div>

            <button type="submit" className="mt-7 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#f2d022] py-3.5 text-base font-bold text-[#0d1840] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344a92]">
              <PenLine size={18} /> Post review
            </button>
            <p className="mt-3 text-center text-xs text-[var(--l-faint)]">Demo: your review is saved in this browser only.</p>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Reviews() {
  const { products } = useStore()
  const [mine, setMine] = useState(load)
  const [open, setOpen] = useState(false)
  const [freshAt, setFreshAt] = useState(null)
  const [edge, setEdge] = useState([true, false])
  const track = useRef(null)
  const all = [...mine, ...REVIEWS]

  const onScroll = () => {
    const el = track.current; if (!el) return
    setEdge([el.scrollLeft < 8, el.scrollLeft + el.clientWidth > el.scrollWidth - 8])
  }
  const go = dir => {
    const el = track.current; if (!el) return
    const card = el.firstElementChild?.getBoundingClientRect().width || 380
    el.scrollBy({ left: dir * (card + 24), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const post = r => {
    const next = [r, ...mine].slice(0, 20)
    setMine(next); setFreshAt(r.at); setOpen(false)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* storage may be blocked */ }
    requestAnimationFrame(() => track.current?.scrollTo({ left: 0, behavior: 'smooth' }))
  }
  const arrow = 'grid size-12 place-items-center rounded-full ring-1 ring-[var(--l-line)] text-[var(--l-head)] transition hover:bg-[var(--l-card)] disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-[#344a92]'

  return (
    <section id="land-reviews" className="pt-28">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <div className="flex flex-col gap-8 border-b border-[var(--l-line)] pb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] text-[var(--l-head)]">What customers say</h2>
            <p className="mt-3 text-lg text-[var(--l-muted)]">Real words from people who order from our Battaramulla shop.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
            <div className="flex items-center gap-4">
              <span className="font-display text-5xl font-extrabold leading-none text-[var(--l-head)]">{REVIEW_SUMMARY.score}</span>
              <span>
                <Stars n={REVIEW_SUMMARY.score} size={17} />
                <span className="mt-1 block whitespace-nowrap text-sm text-[var(--l-muted)]">{REVIEW_SUMMARY.count} ratings</span>
              </span>
            </div>
            <span className="hidden h-12 w-px bg-[var(--l-line)] sm:block" />
            <button onClick={() => setOpen(true)} className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-[var(--l-head)] px-6 font-semibold text-[var(--l-bg)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344a92]">
              <PenLine size={17} /> Write a review
            </button>
          </div>
        </div>
        <AnimatePresence>
          {freshAt && mine[0]?.at === freshAt && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} role="status"
              className="flex items-center gap-2 overflow-hidden pt-6 text-[15px] font-semibold text-[#2e9e6b]">
              <Check size={18} /> Thanks, {mine[0].name.split(' ')[0]}. Your review is posted.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* one calm row of reviews; it lines up with the page and scrolls sideways */}
      <div ref={track} onScroll={onScroll} tabIndex={0} aria-label="Customer reviews"
        className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-2 outline-none [scrollbar-width:none] lg:scroll-px-[max(40px,calc((100vw-1440px)/2+40px))] lg:px-[max(40px,calc((100vw-1440px)/2+40px))] [&::-webkit-scrollbar]:hidden">
        {all.map(r => <ReviewCard key={r.at || r.name} r={r} fresh={r.at && r.at === freshAt} />)}
      </div>

      <div className="mx-auto mt-8 flex max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-10">
        <p className="text-sm text-[var(--l-faint)]">{SAMPLE_REVIEWS ? 'Sample reviews for the demo. ' : ''}Overall rating from public listings.</p>
        <div className="flex gap-3">
          <button onClick={() => go(-1)} disabled={edge[0]} aria-label="Previous reviews" className={arrow}><ChevronLeft size={20} /></button>
          <button onClick={() => go(1)} disabled={edge[1]} aria-label="Next reviews" className={arrow}><ChevronRight size={20} /></button>
        </div>
      </div>

      <WriteReview open={open} onClose={() => setOpen(false)} onPost={post} products={products} />
    </section>
  )
}
