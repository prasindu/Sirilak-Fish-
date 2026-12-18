import { motion } from 'framer-motion'
import { MapPin, Phone, ExternalLink, Route } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { areaById } from '../../../data/catalog.js'
import { lkr, mapsLink, routeLink } from '../../../lib/format.js'
import { Badge, Button, StatusBadge } from '../../../components/ui/UI.jsx'
import { PageHead } from '../common.jsx'

function Stop({ o, n }) {
  const { setStatus, toast } = useStore()
  return (
    <div className="rounded-2xl border border-line bg-raised p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-bold">{n && <span className="grid size-7 place-items-center rounded-full bg-royal text-xs text-on-royal">{n}</span>}{o.no}</p>
        <StatusBadge status={o.status} />
      </div>
      <p className="mt-2 font-semibold">{o.customer.name}</p>
      <p className="flex items-start gap-2 text-sm text-muted"><MapPin size={14} className="mt-1 shrink-0" /> {o.customer.address}, {areaById[o.customer.area]?.name}</p>
      <p className="tnum mt-1 flex items-center gap-2 text-sm"><Phone size={14} /> {o.customer.phone}</p>
      <p className="mt-2 text-sm">{o.slot.time} · {o.payment.method === 'COD' ? <span className="font-bold">Collect {lkr(o.total)}</span> : 'Already paid'}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={mapsLink(o.customer.lat, o.customer.lng)} target="_blank" rel="noreferrer"><Button size="sm" variant="outline"><ExternalLink size={14} /> Navigate</Button></a>
        {o.status === 'Assigned'
          ? <Button size="sm" onClick={() => { setStatus(o.no, 'Out for Delivery'); toast(`${o.no} is on the way`) }}>Start delivery</Button>
          : <Button size="sm" variant="sun" onClick={() => { setStatus(o.no, 'Delivered'); toast(`${o.no} delivered`) }}>Mark delivered</Button>}
      </div>
    </div>
  )
}

// The rider's own view: trips first (several stops in one run), then single orders.
export default function Deliveries() {
  const { orders, staff, setStatus, toast } = useStore()
  const mine = orders.filter(o => o.riderId === staff?.riderId && ['Assigned', 'Out for Delivery'].includes(o.status))
  const doneToday = orders.filter(o => o.riderId === staff?.riderId && o.status === 'Delivered' && new Date(o.history.at(-1).at).toDateString() === new Date().toDateString()).length
  const trips = Object.values(mine.filter(o => o.trip).reduce((m, o) => ((m[o.trip.id] ||= []).push(o), m), {})).map(l => l.sort((a, b) => a.trip.stop - b.trip.stop))
  const singles = mine.filter(o => !o.trip)
  return (
    <>
      <PageHead title="My deliveries" sub={`${mine.length} to deliver · ${doneToday} delivered today`} />
      <div className="space-y-6">
        {trips.map((stops, i) => {
          const collect = stops.filter(o => o.payment.method === 'COD').reduce((s, o) => s + o.total, 0)
          const waiting = stops.filter(o => o.status === 'Assigned')
          return (
            <motion.section key={stops[0].trip.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} className="rounded-3xl border-2 border-royal/40 bg-ice/50 p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-lg font-bold"><Route size={18} className="text-royal" /> Trip {stops[0].trip.id} <Badge tone="royal">{stops.length} stops</Badge></p>
                  {collect > 0 && <p className="text-sm text-muted">Collect {lkr(collect)} in cash on this trip</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={routeLink(stops.map(o => o.customer))} target="_blank" rel="noreferrer"><Button variant="outline"><ExternalLink size={16} /> Full route</Button></a>
                  {waiting.length > 0 && <Button onClick={() => { waiting.forEach(o => setStatus(o.no, 'Out for Delivery')); toast(`Trip ${stops[0].trip.id} started`) }}>Start trip</Button>}
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-3">{stops.map(o => <Stop key={o.no} o={o} n={o.trip.stop} />)}</div>
            </motion.section>
          )
        })}
        {singles.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">{singles.map(o => <Stop key={o.no} o={o} />)}</div>
        )}
      </div>
      {mine.length === 0 && <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">No deliveries assigned to you right now.</p>}
    </>
  )
}
