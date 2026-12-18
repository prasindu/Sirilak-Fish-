import { motion } from 'framer-motion'
import { useState } from 'react'
import { Check, Search, Bike, Phone, PackageCheck, ClipboardCheck, UserCheck, Home, XCircle } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { go } from '../../../app/router.js'
import { lkr, kg, dt, cls } from '../../../lib/format.js'
import { areaById, ymd } from '../../../data/catalog.js'
import { Button, Field, Input, StatusBadge } from '../../../components/ui/UI.jsx'
import MessagePreview from '../components/MessagePreview.jsx'

const FLOW = [
  ['Pending', 'Order received', ClipboardCheck],
  ['Confirmed', 'Confirmed and being cleaned', PackageCheck],
  ['Assigned', 'Rider assigned', UserCheck],
  ['Out for Delivery', 'On the way', Bike],
  ['Delivered', 'Delivered', Home],
]

export function Timeline({ order }) {
  const { riders } = useStore()
  const cancelled = order.status === 'Cancelled'
  const idx = FLOW.findIndex(f => f[0] === order.status)
  const rider = riders.find(r => r.id === order.riderId)
  return (
    <ol className="relative">
      {FLOW.map(([s, label, Icon], i) => {
        const h = order.history.find(x => x.status === s)
        const done = !cancelled && i <= idx
        const current = !cancelled && i === idx
        return (
          <li key={s} className="relative flex gap-4 pb-7 last:pb-0">
            {i < FLOW.length - 1 && (
              <span className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-line">
                <motion.span className="block w-full bg-royal" initial={{ height: 0 }} animate={{ height: done && i < idx ? '100%' : 0 }} transition={{ duration: .5, delay: i * .25 }} />
              </span>
            )}
            <motion.span initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * .25, type: 'spring', stiffness: 300, damping: 18 }}
              className={cls('relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2', done ? 'border-royal bg-royal text-on-royal' : 'border-line bg-raised text-muted')}>
              {done && !current ? <Check size={18} /> : <Icon size={18} />}
              {current && order.status !== 'Delivered' && <span className="absolute inset-0 animate-ping rounded-full border-2 border-royal motion-reduce:animate-none" />}
            </motion.span>
            <div className="pt-1.5">
              <p className={cls('font-bold', !done && 'text-muted')}>{label}</p>
              {h && <p className="tnum text-sm text-muted">{dt(h.at)}</p>}
              {s === 'Assigned' && rider && done && <p className="mt-1 text-sm">{rider.name} · <span className="tnum">{rider.phone}</span> · {rider.vehicle.split(' · ')[0]}</p>}
            </div>
          </li>
        )
      })}
      {cancelled && (
        <li className="mt-2 flex items-center gap-3 rounded-2xl bg-bad/10 p-4 text-bad"><XCircle size={20} /> This order was cancelled {dt(order.history.at(-1).at)}</li>
      )}
    </ol>
  )
}

export function OrderPage({ no }) {
  const { orders } = useStore()
  const order = orders.find(o => o.no === no)
  if (!order) return <TrackPage notFound={no} />
  const fresh = Date.now() - new Date(order.createdAt).getTime() < 10 * 60e3
  const area = areaById[order.customer.area]
  return (
    <div className="mx-auto max-w-[1000px] px-4 pt-10">
      {fresh && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col items-center text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: .1 }} className="grid size-20 place-items-center rounded-full bg-sun text-on-sun">
            <motion.svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <motion.path d="M5 12.5l4.5 4.5L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .35, duration: .45 }} />
            </motion.svg>
          </motion.div>
          <h1 className="mt-5 text-4xl font-extrabold">Thank you, {order.customer.name.split(' ')[0]}!</h1>
          <p className="mt-2 text-lg text-muted">Your order <span className="font-bold text-ink">{order.no}</span> is in. We’ll start cleaning it soon.</p>
          <MessagePreview order={order} />
          <p className="mt-2 text-xs text-muted">In this demo no email or SMS is actually sent.</p>
        </motion.div>
      )}
      <div className="grid gap-6 md:grid-cols-[1fr_360px]">
        <section className="rounded-3xl border border-line bg-raised p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-sans text-xl font-bold">Order {order.no}</h2>
            <StatusBadge status={order.status} />
          </div>
          <Timeline order={order} />
        </section>
        <aside className="space-y-4">
          <div className="rounded-3xl border border-line bg-raised p-5">
            <h3 className="font-sans font-bold">Delivery</h3>
            <p className="mt-2 text-sm">{order.slot.date === ymd(new Date()) ? 'Today' : order.slot.date}, {order.slot.time}</p>
            <p className="text-sm text-muted">{order.customer.address}, {area?.name}</p>
          </div>
          <div className="rounded-3xl border border-line bg-raised p-5">
            <h3 className="font-sans font-bold">Items</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {order.items.map(l => <li key={l.productId + l.cut} className="flex justify-between gap-2"><span>{l.name} · {kg(l.weight)}<span className="block text-muted">{l.cutLabel}</span></span><span className="tnum">{lkr(l.lineTotal)}</span></li>)}
            </ul>
            {order.promo && <div className="flex justify-between text-ok"><span>Promo {order.promo.code}</span><span className="tnum">− {lkr(order.promo.amount)}</span></div>}
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-bold"><span>Total</span><span className="tnum">{lkr(order.total)}</span></div>
            <p className="mt-1 text-sm text-muted">{order.payment.method === 'COD' ? 'Cash on delivery' : `Paid with ${order.payment.method}`}</p>
          </div>
          <div className="rounded-3xl bg-surface p-5 text-sm">
            <p className="font-semibold">Need help?</p>
            <p className="mt-1 flex items-center gap-2 text-muted"><Phone size={14} /> Call 011 234 5678 with your order number</p>
          </div>
          <Button variant="outline" className="w-full" onClick={() => go('')}>Keep shopping</Button>
        </aside>
      </div>
    </div>
  )
}

export function TrackPage({ notFound }) {
  const { orders, customer } = useStore()
  const [no, setNo] = useState(notFound || '')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState(notFound ? 'We could not find that order.' : '')
  const mine = customer ? orders.filter(o => o.customer.phone === customer.phone).slice(0, 5) : []
  const find = e => {
    e.preventDefault()
    const n = no.trim().toUpperCase().replace(/^(\d)/, 'SRL-$1')
    const o = orders.find(x => x.no === n && x.customer.phone.replace(/\D/g, '').endsWith(phone.replace(/\D/g, '').slice(-4)))
    if (o && phone.replace(/\D/g, '').length >= 4) go(`order-${o.no}`)
    else setErr('No order matches that number and phone. Check both and try again.')
  }
  const sample = orders.find(o => o.status === 'Out for Delivery') || orders[0]
  return (
    <div className="mx-auto max-w-xl px-4 pt-14">
      <h1 className="text-4xl font-extrabold">Track your order</h1>
      <p className="mt-2 text-muted">Enter your order number and the last 4 digits of your phone.</p>
      <form onSubmit={find} className="mt-8 space-y-4 rounded-3xl border border-line bg-raised p-6">
        <Field label="Order number"><Input value={no} onChange={e => setNo(e.target.value)} placeholder="SRL-10345" /></Field>
        <Field label="Last 4 digits of your phone"><Input value={phone} onChange={e => setPhone(e.target.value)} inputMode="numeric" placeholder="4567" /></Field>
        {err && <p className="text-sm text-bad">{err}</p>}
        <Button type="submit" size="lg" className="w-full"><Search size={18} /> Find my order</Button>
      </form>
      {sample && <p className="mt-4 text-sm text-muted">Try the demo: order <button className="font-semibold text-royal underline underline-offset-2" onClick={() => { setNo(sample.no); setPhone(sample.customer.phone.slice(-4)); setErr('') }}>{sample.no}</button></p>}
      {mine.length > 0 && (
        <div className="mt-10">
          <h2 className="font-sans text-lg font-bold">Your recent orders</h2>
          <ul className="mt-3 space-y-2">
            {mine.map(o => (
              <li key={o.no}><a href={`#order-${o.no}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-raised p-4 hover:border-royal">
                <span><span className="font-bold">{o.no}</span><span className="block text-sm text-muted">{dt(o.createdAt)} · {lkr(o.total)}</span></span>
                <StatusBadge status={o.status} />
              </a></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
