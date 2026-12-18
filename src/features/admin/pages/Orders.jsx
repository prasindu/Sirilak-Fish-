import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Search, MapPin, ExternalLink, Mail, MessageSquare, Phone, Bike, X, CheckCircle2, Route, ArrowUp, ArrowDown, AlertTriangle } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { STATUSES, areaById } from '../../../data/catalog.js'
import { lkr, kg, dt, mapsLink, cls } from '../../../lib/format.js'
import { Badge, Button, Input, Modal, Select, StatusBadge } from '../../../components/ui/UI.jsx'
import { PageHead, th, td } from '../common.jsx'

const NEXT = { Pending: 'Confirmed', Assigned: 'Out for Delivery', 'Out for Delivery': 'Delivered' }
const NEXT_LABEL = { Pending: 'Confirm order', Assigned: 'Mark out for delivery', 'Out for Delivery': 'Mark delivered' }

export function riderLoad(orders, id) {
  return orders.filter(o => o.riderId === id && ['Assigned', 'Out for Delivery'].includes(o.status)).length
}

export function AssignRider({ order, onClose }) {
  const { assignRider, toast } = useStore()
  return (
    <Modal open={!!order} onClose={onClose} title={`Assign a rider to ${order?.no}`}>
      {order && (
        <>
          <p className="mb-4 text-sm text-muted">Deliver to {areaById[order.customer.area]?.name}, {order.slot.time}. Riders with fewer active deliveries are listed first.</p>
          <RiderPicker onPick={r => { assignRider(order.no, r.id); toast(`${r.name} assigned to ${order.no}`); onClose() }} />
        </>
      )}
    </Modal>
  )
}

export const MAX_TRIP = 3

function RiderPicker({ onPick }) {
  const { riders, orders } = useStore()
  return (
    <ul className="space-y-2">
      {riders.filter(r => r.active).map(r => ({ ...r, load: riderLoad(orders, r.id) })).sort((a, b) => (b.available - a.available) || a.load - b.load).map(r => (
        <li key={r.id}>
          <button disabled={!r.available} onClick={() => onPick(r)}
            className="flex w-full items-center gap-3 rounded-2xl border border-line p-3 text-left transition hover:border-royal hover:bg-ice disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent">
            <span className="grid size-11 place-items-center rounded-full bg-ice text-royal"><Bike size={18} /></span>
            <span className="flex-1"><span className="block font-semibold">{r.name}</span><span className="text-sm text-muted">{r.vehicle}</span></span>
            <span className="text-right">
              <Badge tone={r.available ? 'ok' : 'neutral'}>{r.available ? 'Available' : 'Busy'}</Badge>
              <span className="mt-1 block text-xs text-muted">{r.load} active</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

// Give several confirmed orders to one rider as a single trip, in a chosen stop order.
export function TripModal({ nos, onClose, onDone }) {
  const { orders, assignTrip, toast } = useStore()
  const [stops, setStops] = useState(nos)
  const list = stops.map(no => orders.find(o => o.no === no)).filter(Boolean)
  const slots = new Set(list.map(o => `${o.slot.date} ${o.slot.time}`))
  const move = (i, d) => setStops(s => { const n = [...s]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n })
  return (
    <Modal open={nos.length > 0} onClose={onClose} title={`Make a trip with ${nos.length} orders`} wide>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 font-sans font-bold">Stops, in delivery order</h3>
          <ol className="space-y-2">
            {list.map((o, i) => (
              <motion.li layout key={o.no} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-royal text-sm font-bold text-on-royal">{i + 1}</span>
                <span className="flex-1 text-sm"><span className="block font-semibold">{o.no} · {o.customer.name}</span><span className="text-muted">{areaById[o.customer.area]?.name} · {o.slot.time}</span></span>
                <span className="flex flex-col">
                  <button disabled={i === 0} onClick={() => move(i, -1)} className="grid size-7 place-items-center rounded-full hover:bg-raised disabled:opacity-30" aria-label={`Move ${o.no} up`}><ArrowUp size={14} /></button>
                  <button disabled={i === list.length - 1} onClick={() => move(i, 1)} className="grid size-7 place-items-center rounded-full hover:bg-raised disabled:opacity-30" aria-label={`Move ${o.no} down`}><ArrowDown size={14} /></button>
                </span>
              </motion.li>
            ))}
          </ol>
          {slots.size > 1 && <p className="mt-3 flex items-start gap-2 rounded-xl bg-warn/12 p-3 text-sm text-warn"><AlertTriangle size={16} className="mt-0.5 shrink-0" /> These orders have different delivery slots. Check the rider can reach each one on time.</p>}
        </div>
        <div>
          <h3 className="mb-2 font-sans font-bold">Choose the rider</h3>
          <RiderPicker onPick={r => { const id = assignTrip(stops, r.id); toast(`Trip ${id}: ${stops.length} orders given to ${r.name}`); onDone() }} />
        </div>
      </div>
    </Modal>
  )
}

export function OrderDetail({ order, onClose }) {
  const { setStatus, riders, toast } = useStore()
  const [assign, setAssign] = useState(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const rider = riders.find(r => r.id === order?.riderId)
  return (
    <AnimatePresence>
      {order && (
        <motion.div className="fixed inset-0 z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#0a1028]/45 backdrop-blur-sm" onClick={onClose} />
          <motion.aside role="dialog" aria-label={`Order ${order.no}`} className="absolute inset-y-0 right-0 w-full max-w-xl overflow-auto bg-bg shadow-2xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/90 px-5 py-4 backdrop-blur">
              <div className="flex items-center gap-3"><h2 className="text-2xl font-extrabold">{order.no}</h2><StatusBadge status={order.status} /><Badge tone={order.source === 'Phone' ? 'sun' : 'neutral'}>{order.source}</Badge></div>
              <button onClick={onClose} className="grid size-11 place-items-center rounded-full hover:bg-surface" aria-label="Close"><X size={20} /></button>
            </div>
            <div className="space-y-5 p-5">
              <div className="flex flex-wrap gap-2">
                {NEXT[order.status] && <Button onClick={() => { setStatus(order.no, NEXT[order.status]); toast(`${order.no}: ${NEXT[order.status]}`) }}>{NEXT_LABEL[order.status]}</Button>}
                {order.status === 'Confirmed' && <Button onClick={() => setAssign(order)}><Bike size={18} /> Assign rider</Button>}
                {['Assigned', 'Out for Delivery'].includes(order.status) && <Button variant="outline" onClick={() => setAssign(order)}>Change rider</Button>}
                {!['Delivered', 'Cancelled'].includes(order.status) && <Button variant="ghost" className="!text-bad" onClick={() => setConfirmCancel(true)}>Cancel order</Button>}
              </div>

              <section className="rounded-2xl border border-line bg-raised p-4">
                <h3 className="font-sans font-bold">Customer</h3>
                <p className="mt-2 font-semibold">{order.customer.name}</p>
                <p className="flex items-center gap-2 text-sm text-muted"><Phone size={14} /> <span className="tnum">{order.customer.phone}</span>{order.customer.email && <> · {order.customer.email}</>}</p>
                <p className="mt-2 flex items-start gap-2 text-sm"><MapPin size={14} className="mt-1 shrink-0 text-royal" /> {order.customer.address}, {areaById[order.customer.area]?.name}</p>
                <a href={mapsLink(order.customer.lat, order.customer.lng)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-royal">Open in Google Maps <ExternalLink size={13} /></a>
                <p className="mt-1 text-xs text-muted">Location: {order.customer.lat}, {order.customer.lng}{order.customer.locationSource ? ` (${order.customer.locationSource})` : ''}</p>
                {order.customer.note && <p className="mt-2 rounded-xl bg-surface p-2 text-sm">Note: {order.customer.note}</p>}
              </section>

              <section className="rounded-2xl border border-line bg-raised p-4">
                <h3 className="font-sans font-bold">Items</h3>
                <ul className="mt-2 divide-y divide-line text-sm">
                  {order.items.map(l => (
                    <li key={l.productId + l.cut} className="flex justify-between gap-2 py-2"><span><span className="font-semibold">{l.name}</span> · {kg(l.weight)} <span className="block text-muted">{l.cutLabel}, about {kg(l.netWeight)} net</span></span><span className="tnum">{lkr(l.lineTotal)}</span></li>
                  ))}
                </ul>
                <div className="mt-2 space-y-1 border-t border-line pt-2 text-sm">
                  <div className="flex justify-between text-muted"><span>Delivery</span><span className="tnum">{order.deliveryFee ? lkr(order.deliveryFee) : 'Free'}</span></div>
                  {order.promo && <div className="flex justify-between text-ok"><span>Promo {order.promo.code}</span><span className="tnum">− {lkr(order.promo.amount)}</span></div>}
            <div className="flex justify-between font-bold"><span>Total</span><span className="tnum">{lkr(order.total)}</span></div>
                  <div className="flex justify-between text-muted"><span>Payment</span><span>{order.payment.method} · {order.payment.status}</span></div>
                  <div className="flex justify-between text-muted"><span>Slot</span><span>{order.slot.date}, {order.slot.time}</span></div>
                  {rider && <div className="flex justify-between text-muted"><span>Rider</span><span>{rider.name} · {rider.phone}</span></div>}
                  {order.trip && <div className="flex justify-between text-muted"><span>Trip</span><span>{order.trip.id}, stop {order.trip.stop} of {order.trip.of}</span></div>}
                </div>
              </section>

              <section className="rounded-2xl border border-line bg-raised p-4">
                <h3 className="font-sans font-bold">Status history</h3>
                <ol className="mt-3 space-y-3">
                  {order.history.map((h, i) => (
                    <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .05 }} className="flex items-start gap-3 text-sm">
                      <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-royal" />
                      <span className="flex-1"><span className="font-semibold">{h.status}</span>{h.note ? ` · ${h.note}` : ''}<span className="block text-muted">by {h.by}</span></span>
                      <span className="tnum text-muted">{dt(h.at)}</span>
                    </motion.li>
                  ))}
                </ol>
              </section>

              <section className="rounded-2xl border border-line bg-raised p-4 text-sm">
                <h3 className="font-sans font-bold">Customer notices</h3>
                <p className="mt-2 flex items-center gap-2"><Mail size={14} className="text-royal" /> Confirmation email {order.notices?.email ? `queued ${dt(order.notices.email)}` : 'not sent, no email given'}</p>
                <p className="mt-1 flex items-center gap-2"><MessageSquare size={14} className="text-royal" /> Confirmation SMS queued {dt(order.notices?.sms || order.createdAt)}</p>
                <p className="mt-1 text-xs text-muted">Demo: messages are not really sent.</p>
              </section>
            </div>
            <AssignRider order={assign} onClose={() => setAssign(null)} />
            <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} title={`Cancel ${order.no}?`}>
              <p className="text-muted">The customer will be told by SMS. This cannot be undone.</p>
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setConfirmCancel(false)}>Keep order</Button>
                <Button variant="danger" onClick={() => { setStatus(order.no, 'Cancelled'); setConfirmCancel(false); toast(`${order.no} cancelled`) }}>Cancel order</Button>
              </div>
            </Modal>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Orders() {
  const { orders, riders } = useStore()
  const [status, setStatusF] = useState('Active')
  const [source, setSource] = useState('All')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [assign, setAssign] = useState(null)
  const [picked, setPicked] = useState([])
  const [trip, setTrip] = useState([])
  const { toast } = useStore()
  const toggle = no => setPicked(p => p.includes(no) ? p.filter(x => x !== no) : p.length >= MAX_TRIP ? (toast(`A trip can have up to ${MAX_TRIP} orders`), p) : [...p, no])
  const tabs = ['Active', ...STATUSES, 'All']
  const counts = useMemo(() => Object.fromEntries(tabs.map(t => [t, orders.filter(o => t === 'All' || (t === 'Active' ? !['Delivered', 'Cancelled'].includes(o.status) : o.status === t)).length])), [orders]) // eslint-disable-line
  const list = orders.filter(o =>
    (status === 'All' || (status === 'Active' ? !['Delivered', 'Cancelled'].includes(o.status) : o.status === status)) &&
    (source === 'All' || o.source === source) &&
    (`${o.no} ${o.customer.name} ${o.customer.phone}`.toLowerCase().includes(q.toLowerCase())))
  const shown = list.slice(0, 60)
  const openOrder = orders.find(o => o.no === open)

  return (
    <>
      <PageHead title="Orders" sub="Confirm, assign a rider and follow every order to the door. Tick 2 or 3 confirmed orders to send them with one rider as a trip.">
        <a href="#admin-phone"><Button variant="sun"><Phone size={18} /> New phone order</Button></a>
      </PageHead>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
        {tabs.map(t => (
          <button key={t} onClick={() => setStatusF(t)} className={cls('relative inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold', status === t ? 'text-on-royal' : 'bg-raised text-muted hover:text-ink')}>
            {status === t && <motion.span layoutId="order-tab" className="absolute inset-0 rounded-full bg-royal" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">{t}</span><span className="tnum relative text-xs opacity-75">{counts[t]}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <div className="relative min-w-60 flex-1">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search order, name or phone" className="pl-11" aria-label="Search orders" />
        </div>
        <div className="w-40 shrink-0"><Select value={source} onChange={e => setSource(e.target.value)} aria-label="Source"><option>All</option><option>Web</option><option>Phone</option></Select></div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-raised">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-line"><tr>{['', 'Order', 'Placed', 'Customer', 'Area', 'Slot', 'Total', 'Rider', 'Status', ''].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            <AnimatePresence initial={false}>
              {shown.map(o => {
                const r = riders.find(x => x.id === o.riderId)
                return (
                  <motion.tr key={o.no} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(o.no)} className="cursor-pointer border-b border-line last:border-0 hover:bg-surface">
                    <td className={cls(td, 'w-10 pr-0')} onClick={e => e.stopPropagation()}>
                      {o.status === 'Confirmed' && <input type="checkbox" checked={picked.includes(o.no)} onChange={() => toggle(o.no)} aria-label={`Add ${o.no} to a trip`} className="size-5 cursor-pointer accent-[var(--royal)]" />}
                    </td>
                    <td className={td}><span className="font-bold">{o.no}</span>{o.source === 'Phone' && <Badge tone="sun" className="ml-2">Phone</Badge>}</td>
                    <td className={cls(td, 'tnum text-muted')}>{dt(o.createdAt)}</td>
                    <td className={td}>{o.customer.name}</td>
                    <td className={cls(td, 'text-muted')}>{areaById[o.customer.area]?.name}</td>
                    <td className={cls(td, 'text-muted')}>{o.slot.time}</td>
                    <td className={cls(td, 'tnum font-semibold')}>{lkr(o.total)}</td>
                    <td className={td}>{r ? r.name.split(' ')[0] : <span className="text-muted">None</span>}{o.trip && <Badge tone="royal" className="ml-2"><Route size={11} /> {o.trip.id} · {o.trip.stop}/{o.trip.of}</Badge>}</td>
                    <td className={td}><StatusBadge status={o.status} /></td>
                    <td className={td} onClick={e => e.stopPropagation()}>
                      {o.status === 'Confirmed' && <Button size="sm" onClick={() => setAssign(o)}>Assign</Button>}
                      {o.status === 'Pending' && <QuickConfirm no={o.no} />}
                    </td>
                  </motion.tr>
                )
              })}
            </AnimatePresence>
          </tbody>
        </table>
        {list.length === 0 && <p className="p-10 text-center text-muted">No orders here.</p>}
      </div>
      {list.length > shown.length && <p className="mt-3 text-sm text-muted">Showing the latest 60 of {list.length}. Use search or filters to narrow down.</p>}
      <OrderDetail order={openOrder} onClose={() => setOpen(null)} />
      <AssignRider order={assign} onClose={() => setAssign(null)} />
      <TripModal key={trip.join()} nos={trip} onClose={() => setTrip([])} onDone={() => { setTrip([]); setPicked([]) }} />
      <AnimatePresence>
        {picked.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 34 }}
            className="fixed inset-x-3 bottom-4 z-30 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0d1840] p-3 pl-5 text-white shadow-2xl">
            <span className="text-sm"><span className="font-bold">{picked.length} of {MAX_TRIP}</span> orders picked for one trip</span>
            <span className="flex gap-2">
              <Button size="sm" variant="ghost" className="!text-white hover:!bg-white/10" onClick={() => setPicked([])}>Clear</Button>
              <Button size="sm" variant="sun" disabled={picked.length < 2} onClick={() => setTrip(picked)}><Route size={15} /> Assign as one trip</Button>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function QuickConfirm({ no }) {
  const { setStatus, toast } = useStore()
  return <Button size="sm" variant="outline" onClick={() => { setStatus(no, 'Confirmed'); toast(`${no} confirmed`) }}><CheckCircle2 size={15} /> Confirm</Button>
}
