import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Banknote, Bike, Check, ChevronRight, CircleUser, Clock, ExternalLink, History, Home, LogOut, MapPin, Navigation, Package, Phone, Power, Route, Store } from 'lucide-react'
import { useStore } from '../../lib/store.jsx'
import { areaById } from '../../data/catalog.js'
import { go } from '../../app/router.js'
import { cls, kg, lkr, mapsLink, routeLink, time } from '../../lib/format.js'
import { StatusBadge } from '../../components/ui/UI.jsx'

const ease = [0.22, 1, 0.36, 1]
const isToday = iso => new Date(iso).toDateString() === new Date().toDateString()
const lastAt = o => o.history.at(-1)?.at

// Slide the handle to the end to confirm. Safer than a tap for "Delivered", which can't be undone by the rider.
function SlideToConfirm({ label, onDone }) {
  const track = useRef(null)
  const x = useMotionValue(0)
  const [max, setMax] = useState(240)
  const fill = useTransform(x, v => v + 56)
  const fade = useTransform(x, [0, max * .6], [1, 0])
  useEffect(() => { if (track.current) setMax(track.current.offsetWidth - 60) }, [])
  return (
    <div ref={track} className="relative h-[60px] select-none overflow-hidden rounded-full bg-[#0d1840] p-1">
      <motion.div className="absolute inset-y-1 left-1 rounded-full bg-[#f2d022]/25" style={{ width: fill }} />
      <motion.span style={{ opacity: fade }} className="pointer-events-none absolute inset-0 grid place-items-center pl-10 text-sm font-bold text-white">{label}</motion.span>
      <motion.button type="button" drag="x" dragConstraints={{ left: 0, right: max }} dragElastic={0} dragMomentum={false} style={{ x }}
        onDragEnd={() => { if (x.get() > max * .85) { animate(x, max, { duration: .15 }); onDone() } else animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 }) }}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone() } }}
        aria-label={`${label}. Press Enter to confirm.`}
        className="relative z-10 grid size-[52px] cursor-grab place-items-center rounded-full bg-[#f2d022] text-[#1b1f33] shadow-lg active:cursor-grabbing">
        <ChevronRight size={24} />
      </motion.button>
    </div>
  )
}

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className={cls('rounded-2xl p-3', tone === 'sun' ? 'bg-[#f2d022] text-[#1b1f33]' : 'bg-white/10 text-white')}>
      <Icon size={16} className="opacity-70" />
      <p className="tnum mt-2 text-lg font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-[11px] font-semibold opacity-70">{label}</p>
    </div>
  )
}

// One delivery in a list.
function StopCard({ o, n, onOpen }) {
  return (
    <button onClick={onOpen} className="flex w-full items-start gap-3 rounded-2xl bg-raised p-4 text-left ring-1 ring-line transition hover:ring-royal/40 focus-visible:outline-2 focus-visible:outline-royal">
      <span className={cls('grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold', o.status === 'Out for Delivery' ? 'bg-[#f2d022] text-[#1b1f33]' : 'bg-royal text-on-royal')}>{n || <Package size={16} />}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2"><span className="font-bold">{o.customer.name}</span><span className="tnum text-xs text-muted">{o.no}</span></span>
        <span className="mt-0.5 line-clamp-1 text-sm text-muted">{o.customer.address}, {areaById[o.customer.area]?.name}</span>
        <span className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <StatusBadge status={o.status} />
          <span className="inline-flex items-center gap-1 text-muted"><Clock size={12} /> {o.slot.time}</span>
          {o.payment.method === 'COD' && o.payment.status !== 'Paid' && <span className="tnum font-bold text-ink">Collect {lkr(o.total)}</span>}
        </span>
      </span>
      <ChevronRight size={18} className="mt-2 text-muted" />
    </button>
  )
}

function Today({ me, mine, doneToday, onOpen, onToggle }) {
  const { orders, setStatus, assignTrip, toast } = useStore()
  // Demo helper: hand this rider up to 3 waiting orders as one trip, as the shop would.
  const waitingPool = orders.filter(o => ['Pending', 'Confirmed'].includes(o.status)).slice(0, 3)
  const takeTrip = () => { const id = assignTrip(waitingPool.map(o => o.no), me.id, 'Demo'); toast(`Trip ${id} added with ${waitingPool.length} stops`) }
  const collect = mine.filter(o => o.payment.method === 'COD').reduce((s, o) => s + o.total, 0)
  const trips = Object.values(mine.filter(o => o.trip).reduce((m, o) => ((m[o.trip.id] ||= []).push(o), m), {})).map(l => l.sort((a, b) => a.trip.stop - b.trip.stop))
  const singles = mine.filter(o => !o.trip)
  const hour = new Date().getHours()
  return (
    <>
      <header className="rounded-b-[28px] bg-[#0d1840] px-5 pb-6 pt-12 text-white">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-[#f2d022] font-bold text-[#1b1f33]">{me.name.split(' ').map(w => w[0]).join('')}</span>
          <div className="flex-1">
            <p className="text-sm text-white/60">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}</p>
            <p className="font-bold">{me.name}</p>
          </div>
          <button onClick={onToggle} aria-pressed={me.available}
            className={cls('flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold transition', me.available ? 'bg-emerald-400 text-[#06281a]' : 'bg-white/15 text-white')}>
            <Power size={14} /> {me.available ? 'Online' : 'Offline'}
          </button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <Stat icon={Package} label="To deliver" value={mine.length} tone="sun" />
          <Stat icon={Check} label="Delivered today" value={doneToday} />
          <Stat icon={Banknote} label="Cash to collect" value={lkr(collect).replace('Rs ', '')} />
        </div>
      </header>

      <div className="space-y-6 px-4 py-5">
        {!me.available && <p className="rounded-2xl bg-warn/15 p-4 text-sm font-semibold text-ink">You’re offline, so the shop won’t give you new orders. Go online when you’re ready.</p>}
        {trips.map(stops => {
          const waiting = stops.filter(o => o.status === 'Assigned')
          return (
            <section key={stops[0].trip.id} className="rounded-3xl bg-ice/60 p-3 ring-1 ring-royal/20">
              <div className="flex items-center justify-between gap-2 px-1 pb-3">
                <p className="flex items-center gap-2 font-bold"><Route size={17} className="text-royal" /> Trip {stops[0].trip.id} · {stops.length} stops</p>
                <a href={routeLink(stops.map(o => o.customer))} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-royal"><Navigation size={14} /> Route</a>
              </div>
              <div className="space-y-2">{stops.map(o => <StopCard key={o.no} o={o} n={o.trip.stop} onOpen={() => onOpen(o.no)} />)}</div>
              {waiting.length > 0 && (
                <button onClick={() => { waiting.forEach(o => setStatus(o.no, 'Out for Delivery', me.name)); toast(`Trip ${stops[0].trip.id} started`) }}
                  className="mt-3 h-12 w-full rounded-2xl bg-royal font-bold text-on-royal transition active:scale-[.98]">Start trip</button>
              )}
            </section>
          )
        })}
        {singles.length > 0 && (
          <section>
            <h2 className="px-1 pb-2 text-sm font-bold text-muted">Single orders</h2>
            <div className="space-y-2">{singles.map(o => <StopCard key={o.no} o={o} onOpen={() => onOpen(o.no)} />)}</div>
          </section>
        )}
        {mine.length < 3 && waitingPool.length > 0 && me.available && (
          <button onClick={takeTrip} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-royal/30 py-3 text-sm font-bold text-royal">
            <Route size={16} /> Demo: get a trip of {waitingPool.length} waiting orders
          </button>
        )}
        {mine.length === 0 && (
          <div className="rounded-3xl border-2 border-dashed border-line p-8 text-center">
            <Bike size={32} className="mx-auto text-muted" />
            <p className="mt-3 font-bold">No deliveries right now</p>
            <p className="mt-1 text-sm text-muted">New orders appear here as soon as the shop assigns them to you.</p>
          </div>
        )}
      </div>
    </>
  )
}

// One order: where to go, who to call, what to hand over, and the next step.
function OrderDetail({ o, me, onBack }) {
  const { setStatus, toast } = useStore()
  const cod = o.payment.method === 'COD' && o.payment.status !== 'Paid'
  return (
    <motion.div initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: .3, ease }} className="min-h-full bg-bg">
      <header className="sticky top-0 z-10 flex items-center gap-2 bg-bg/90 px-3 pb-3 pt-11 backdrop-blur">
        <button onClick={onBack} aria-label="Back" className="grid size-11 place-items-center rounded-full hover:bg-raised"><ArrowLeft size={20} /></button>
        <div className="flex-1"><p className="font-bold">{o.no}</p><p className="text-xs text-muted">{o.trip ? `Trip ${o.trip.id}, stop ${o.trip.stop} of ${o.trip.of}` : 'Single order'}</p></div>
        <StatusBadge status={o.status} />
      </header>
      <div className="space-y-4 px-4">
        {/* map preview that opens Google Maps */}
        <a href={mapsLink(o.customer.lat, o.customer.lng)} target="_blank" rel="noreferrer" className="relative block h-36 overflow-hidden rounded-3xl bg-[#dfe7f7] ring-1 ring-line">
          <svg viewBox="0 0 300 140" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path d="M0 50 H300 M0 105 H300 M70 0 V140 M190 0 V140 M240 0 L120 140" stroke="#fff" strokeWidth="10" />
            <path d="M40 120 C 80 110 90 70 130 66 S 180 40 200 36" fill="none" stroke="#344a92" strokeWidth="3" strokeDasharray="4 6" strokeLinecap="round" />
            <circle cx="40" cy="120" r="7" fill="#0d1840" />
          </svg>
          <span className="absolute left-[64%] top-[14%] grid size-10 -translate-x-1/2 place-items-center rounded-full bg-[#f2d022] text-[#1b1f33] shadow-lg ring-4 ring-white"><MapPin size={18} /></span>
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#0d1840] shadow"><ExternalLink size={12} /> Open in Google Maps</span>
        </a>

        <section className="rounded-3xl bg-raised p-4 ring-1 ring-line">
          <p className="text-lg font-bold">{o.customer.name}</p>
          <p className="mt-1 flex items-start gap-2 text-sm text-muted"><MapPin size={15} className="mt-0.5 shrink-0" /> {o.customer.address}, {areaById[o.customer.area]?.name}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted"><Clock size={15} /> Deliver {o.slot.time}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a href={`tel:${o.customer.phone.replace(/\s/g, '')}`} className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-ice font-bold text-royal"><Phone size={17} /> Call</a>
            <a href={mapsLink(o.customer.lat, o.customer.lng)} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-ice font-bold text-royal"><Navigation size={17} /> Navigate</a>
          </div>
        </section>

        <section className={cls('rounded-3xl p-4', cod ? 'bg-[#f2d022] text-[#1b1f33]' : 'bg-raised ring-1 ring-line')}>
          <p className="text-sm font-semibold opacity-75">{cod ? 'Collect in cash' : 'Payment'}</p>
          <p className="tnum text-3xl font-extrabold">{cod ? lkr(o.total) : 'Already paid'}</p>
          {!cod && <p className="text-sm text-muted">{o.payment.method === 'COD' ? 'Cash collected' : 'Paid online'} · {lkr(o.total)}</p>}
        </section>

        <section className="rounded-3xl bg-raised p-4 ring-1 ring-line">
          <p className="font-bold">In the bag</p>
          <ul className="mt-2 divide-y divide-line text-sm">
            {o.items.map((x, i) => (
              <li key={i} className="flex justify-between gap-3 py-2"><span>{x.name} <span className="text-muted">· {x.cutLabel || x.cut}</span></span><span className="tnum font-semibold">{kg(x.weight)}</span></li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-raised p-4 ring-1 ring-line">
          <p className="font-bold">Timeline</p>
          <ol className="mt-3 space-y-3">
            {o.history.map((h, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className={cls('mt-1 size-2.5 shrink-0 rounded-full', i === o.history.length - 1 ? 'bg-[#f2d022] ring-4 ring-[#f2d022]/30' : 'bg-royal')} />
                <span className="flex-1"><span className="font-semibold">{h.status}</span> <span className="text-muted">by {h.by}</span></span>
                <span className="tnum text-muted">{time(h.at)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* the next step, always at the bottom within thumb reach */}
      {['Assigned', 'Out for Delivery'].includes(o.status) && (
        <div className="sticky bottom-0 z-20 mt-2 bg-gradient-to-t from-bg via-bg to-transparent px-4 pb-6 pt-8">
          {o.status === 'Assigned'
            ? <button onClick={() => { setStatus(o.no, 'Out for Delivery', me.name); toast(`${o.no} is on the way`) }} className="h-[60px] w-full rounded-full bg-royal text-lg font-bold text-on-royal shadow-lg transition active:scale-[.98]">Start delivery</button>
            : <SlideToConfirm key={o.no} label={cod ? `Slide when paid ${lkr(o.total)}` : 'Slide to mark delivered'} onDone={() => { setStatus(o.no, 'Delivered', me.name); toast(`${o.no} delivered`); setTimeout(onBack, 500) }} />}
        </div>
      )}
    </motion.div>
  )
}

function HistoryTab({ done }) {
  const total = done.reduce((s, o) => s + o.total, 0)
  return (
    <div className="px-4 pb-6 pt-12">
      <h1 className="font-display text-3xl font-extrabold">Delivered</h1>
      <p className="text-muted">{done.length} orders today · {lkr(total)} in value</p>
      <div className="mt-5 space-y-2">
        {done.map(o => (
          <div key={o.no} className="flex items-center gap-3 rounded-2xl bg-raised p-3 ring-1 ring-line">
            <span className="grid size-9 place-items-center rounded-full bg-ok/15 text-ok"><Check size={17} /></span>
            <span className="flex-1"><span className="block font-semibold">{o.customer.name}</span><span className="text-xs text-muted">{o.no} · {areaById[o.customer.area]?.name}</span></span>
            <span className="tnum text-sm text-muted">{time(lastAt(o))}</span>
          </div>
        ))}
        {done.length === 0 && <p className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-muted">Nothing delivered yet today.</p>}
      </div>
    </div>
  )
}

function Profile({ me, onToggle, onOut }) {
  return (
    <div className="px-4 pb-6 pt-12">
      <div className="flex items-center gap-4">
        <span className="grid size-16 place-items-center rounded-full bg-[#0d1840] text-xl font-bold text-[#f2d022]">{me.name.split(' ').map(w => w[0]).join('')}</span>
        <div><h1 className="text-2xl font-extrabold">{me.name}</h1><p className="text-muted">Sirilak Sea Food rider</p></div>
      </div>
      <dl className="mt-6 divide-y divide-line rounded-3xl bg-raised px-4 ring-1 ring-line">
        {[['Phone', me.phone], ['Vehicle', me.vehicle], ['Status', me.available ? 'Online, taking orders' : 'Offline']].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-3.5 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
        ))}
      </dl>
      <button onClick={onToggle} className="mt-4 h-12 w-full rounded-2xl bg-ice font-bold text-royal">{me.available ? 'Go offline' : 'Go online'}</button>
      <button onClick={onOut} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-bold text-bad"><LogOut size={17} /> Sign out</button>
      <button onClick={() => go('start')} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm text-muted"><Store size={16} /> Back to the start page</button>
    </div>
  )
}

const TABS = [['today', 'Today', Home], ['history', 'History', History], ['profile', 'Profile', CircleUser]]

// The rider's phone app. On a computer it shows inside a phone frame, with a short note beside it.
export default function RiderApp() {
  const { orders, riders, setRiders, toast, staff, signOut: endSession } = useStore()
  // Riders sign in on the shared sign-in page with their own account.
  const riderId = staff?.role === 'Rider' ? staff.riderId : null
  const [tab, setTab] = useState('today')
  const [open, setOpen] = useState(null)
  const me = riders.find(r => r.id === riderId && r.active)
  const signOut = () => { endSession(); setTab('today'); go('login~rider') }
  useEffect(() => { if (!riderId) go('login~rider') }, [riderId])
  const toggle = () => { setRiders(rs => rs.map(r => r.id === me.id ? { ...r, available: !r.available } : r)); toast(me.available ? 'You’re offline' : 'You’re online') }

  const mine = me ? orders.filter(o => o.riderId === me.id && ['Assigned', 'Out for Delivery'].includes(o.status)) : []
  const done = me ? orders.filter(o => o.riderId === me.id && o.status === 'Delivered' && isToday(lastAt(o))).sort((a, b) => lastAt(b).localeCompare(lastAt(a))) : []
  const order = open && orders.find(o => o.no === open)

  const screen = !me ? null
    : order ? <OrderDetail key={order.no} o={order} me={me} onBack={() => setOpen(null)} />
      : tab === 'today' ? <Today me={me} mine={mine} doneToday={done.length} onOpen={setOpen} onToggle={toggle} />
        : tab === 'history' ? <HistoryTab done={done} /> : <Profile me={me} onToggle={toggle} onOut={signOut} />

  return (
    <div className="min-h-svh bg-surface lg:flex lg:items-center lg:justify-center lg:py-6">
      {/* the phone */}
      <div className="rider-phone relative mx-auto h-svh w-full overflow-hidden bg-bg text-ink lg:h-[min(820px,calc(100svh-48px))] lg:w-[400px] lg:rounded-[48px] lg:shadow-[0_30px_80px_-30px_rgba(10,16,40,.45)] lg:ring-[10px] lg:ring-[#05091c]">
        <div className="h-full overflow-y-auto overscroll-contain pb-24">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={!me ? 'in' : order ? 'o' : tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }} className="min-h-full">{screen}</motion.div>
          </AnimatePresence>
        </div>
        {me && !order && (
          <nav aria-label="Rider app" className="absolute inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-line bg-raised/95 px-2 pb-5 pt-2 backdrop-blur">
            {TABS.map(([id, label, Icon]) => (
              <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined}
                className={cls('relative flex flex-col items-center gap-1 rounded-2xl py-2 text-xs font-bold transition', tab === id ? 'text-royal' : 'text-muted')}>
                {tab === id && <motion.span layoutId="rider-tab" className="absolute inset-0 rounded-2xl bg-ice" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <Icon size={20} className="relative" /><span className="relative">{label}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  )
}
