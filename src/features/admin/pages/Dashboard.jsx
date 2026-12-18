import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Wallet, ClipboardList, Hourglass, PackageCheck, Bike, Timer, CheckCircle2 } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { ymd, areaById, upcomingSlots } from '../../../data/catalog.js'
import { dailySales, categorySales, itemSales } from '../../../lib/reports.js'
import { lkr, dshort, time } from '../../../lib/format.js'
import { Badge, StatusBadge } from '../../../components/ui/UI.jsx'
import { PageHead, Kpi, Panel } from '../common.jsx'

// 95 -> "1 h 35 min"
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`

const PIE = ['#344a92', '#f2d022', '#6f86d6', '#22336b', '#b8c4ee']

export default function Dashboard() {
  const { orders, riders, products } = useStore()
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 15000); return () => clearInterval(t) }, [])
  const today = ymd(new Date())
  const from14 = ymd(new Date(Date.now() - 13 * 864e5))
  const from30 = ymd(new Date(Date.now() - 29 * 864e5))
  const todays = orders.filter(o => ymd(new Date(o.createdAt)) === today)
  const sales = todays.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0)
  const yesterday = ymd(new Date(Date.now() - 864e5))
  const ySales = orders.filter(o => ymd(new Date(o.createdAt)) === yesterday && o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0)
  const pending = orders.filter(o => ['Pending', 'Confirmed'].includes(o.status)).length
  const delivered = todays.filter(o => o.status === 'Delivered').length
  const activeRiders = riders.filter(r => r.active && r.available).length
  const trend = dailySales(orders, from14, today).map(d => ({ ...d, label: dshort(d.date) }))
  const cats = categorySales(orders, from30, today)
  const top = itemSales(orders, from30, today).slice(0, 6)
  const maxTop = top[0]?.revenue || 1
  // Delivery times: from order to the rider marking it delivered.
  const deliveredAt = o => o.history.findLast?.(h => h.status === 'Delivered')?.at || [...o.history].reverse().find(h => h.status === 'Delivered')?.at
  const lastDone = orders.filter(o => o.status === 'Delivered' && deliveredAt(o)).sort((a, b) => deliveredAt(b).localeCompare(deliveredAt(a)))
  const last10 = lastDone.slice(0, 10).map(o => ({ o, at: deliveredAt(o), mins: Math.round((new Date(deliveredAt(o)) - new Date(o.createdAt)) / 60000) }))
  const week = lastDone.filter(o => deliveredAt(o) >= new Date(Date.now() - 7 * 864e5).toISOString())
  const avgMins = week.length ? Math.round(week.reduce((s, o) => s + (new Date(deliveredAt(o)) - new Date(o.createdAt)) / 60000, 0) / week.length) : 0
  // Stock under 10 kg, lowest first.
  const low = products.filter(p => p.active && p.stockKg < 10).sort((a, b) => a.stockKg - b.stockKg).slice(0, 8).map(p => ({ name: p.name, kg: p.stockKg }))
  const todaySlots = upcomingSlots().filter(s => s.dayLabel === 'Today' || s.dayLabel === 'Tomorrow')
  const onRoad = riders.filter(r => r.active).map(r => {
    const stops = orders.filter(o => o.riderId === r.id && ['Assigned', 'Out for Delivery'].includes(o.status))
    return { r, stops: stops.length, out: stops.some(o => o.status === 'Out for Delivery') }
  })
  const change = ySales ? Math.round((sales - ySales) / ySales * 100) : 0

  return (
    <>
      <PageHead title="Good day" sub={`Here is how Sirilak Sea Food is doing today, ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.`}>
        <span className="inline-flex items-center gap-2 rounded-full bg-raised px-3 py-2 text-sm font-semibold"><span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-70 motion-reduce:animate-none" /><span className="relative inline-flex size-2.5 rounded-full bg-ok" /></span> Live</span>
      </PageHead>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-6">
        <div className="col-span-2 md:col-span-1"><Kpi i={0} accent icon={Wallet} label="Today’s sales" value={lkr(sales)} sub={`${change >= 0 ? '+' : ''}${change}% vs yesterday`} /></div>
        <Kpi i={1} icon={ClipboardList} label="Orders today" value={todays.length} sub={`${todays.filter(o => o.source === 'Phone').length} by phone`} />
        <Kpi i={2} icon={Hourglass} label="Waiting" value={pending} sub="Pending or confirmed" />
        <Kpi i={3} icon={PackageCheck} label="Delivered today" value={delivered} />
        <Kpi i={4} icon={Bike} label="Riders available" value={`${activeRiders}/${riders.filter(r => r.active).length}`} />
        <Kpi i={5} icon={Timer} label="Average delivery time" value={dur(avgMins)} sub="Order to door, last 7 days" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Last 10 deliveries" action={<a href="#admin-orders" className="text-sm font-semibold text-royal">All orders</a>}>
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-surface"><tr>{['Order', 'Customer', 'Rider', 'Ordered', 'Delivered', 'Took'].map((h, i) => <th key={h} className={`px-3 py-2.5 text-xs font-bold text-muted ${i === 0 ? 'pl-5 text-left' : i === 5 ? 'pr-5 text-right' : 'text-left'}`}>{h}</th>)}</tr></thead>
              <tbody>
                {last10.map(({ o, at, mins }) => (
                  <tr key={o.no} className="border-t border-line">
                    <td className="whitespace-nowrap px-3 py-2.5 pl-5 font-semibold">{o.no}</td>
                    <td className="px-3 py-2.5"><span className="block whitespace-nowrap">{o.customer.name}</span><span className="text-xs text-muted">{areaById[o.customer.area]?.name}</span></td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-muted">{riders.find(r => r.id === o.riderId)?.name.split(' ')[0] || '—'}</td>
                    <td className="tnum whitespace-nowrap px-3 py-2.5 text-muted">{dshort(o.createdAt)}, {time(o.createdAt)}</td>
                    <td className="tnum whitespace-nowrap px-3 py-2.5">{dshort(at)}, {time(at)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 pr-5 text-right"><Badge tone={mins <= 180 ? 'ok' : mins <= 300 ? 'warn' : 'bad'}>{dur(mins)}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!last10.length && <p className="py-6 text-center text-muted">No deliveries yet.</p>}
        </Panel>
        <Panel title={<span className="flex items-center gap-2">Low stock {low.length > 0 && <Badge tone="bad">{low.length}</Badge>}</span>} action={<a href="#admin-products" className="text-sm font-semibold text-royal">Update stock</a>}>
          {low.length ? (
            <>
              <div style={{ height: Math.max(160, low.length * 38) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={low} layout="vertical" margin={{ left: 4, right: 24, top: 4, bottom: 4 }}>
                    <CartesianGrid stroke="var(--line)" horizontal={false} />
                    <XAxis type="number" domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} unit=" kg" />
                    <YAxis type="category" dataKey="name" width={110} tick={{ fill: 'var(--ink)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <ReferenceLine x={5} stroke="var(--bad)" strokeDasharray="4 4" />
                    <Tooltip cursor={{ fill: 'var(--surface)' }} contentStyle={{ background: 'var(--raised)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--ink)' }} formatter={v => [`${v} kg left`, 'Stock']} />
                    <Bar dataKey="kg" radius={[0, 8, 8, 0]} barSize={18} animationDuration={800}>
                      {low.map(d => <Cell key={d.name} fill={d.kg < 5 ? 'var(--bad)' : '#f2b705'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-3 flex flex-wrap gap-4 text-xs text-muted"><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-bad" /> Under 5 kg, customers see “Only a few left”</span><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#f2b705]" /> Under 10 kg</span></p>
            </>
          ) : <p className="flex items-center gap-2 py-6 text-ok"><CheckCircle2 size={18} /> Every item has 10 kg or more.</p>}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Delivery slots, today and tomorrow" action={<a href="#admin-delivery" className="text-sm font-semibold text-royal">Manage slots</a>}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {todaySlots.map(sl => {
              const pct = Math.min(100, sl.booked / Math.max(1, sl.capacity) * 100)
              return (
                <li key={sl.id} className="rounded-2xl bg-surface p-3">
                  <div className="flex items-center justify-between gap-2 text-sm"><span className="font-semibold">{sl.dayLabel}, {sl.time}</span><span className="tnum text-muted">{sl.booked}/{sl.capacity}</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-raised"><motion.div className={pct >= 100 ? 'h-full rounded-full bg-bad' : pct >= 75 ? 'h-full rounded-full bg-sun' : 'h-full rounded-full bg-royal'} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: .7 }} /></div>
                  {(sl.full || !sl.open) && <p className="mt-1.5 text-xs text-muted">{sl.closedByStaff ? 'Closed by staff' : sl.full ? 'Full' : 'Past cut-off'}</p>}
                </li>
              )
            })}
          </ul>
        </Panel>
        <Panel title="Riders right now" action={<a href="#admin-riders" className="text-sm font-semibold text-royal">Riders</a>}>
          <ul className="divide-y divide-line">
            {onRoad.map(({ r, stops, out }) => (
              <li key={r.id} className="flex items-center gap-3 py-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-ice text-sm font-bold text-royal">{r.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</span>
                <span className="flex-1"><span className="block font-semibold">{r.name}</span><span className="text-xs text-muted">{r.vehicle}</span></span>
                {out ? <Badge tone="sun">On the road, {stops} stop{stops > 1 ? 's' : ''}</Badge> : stops ? <Badge tone="royal">{stops} to pick up</Badge> : r.available ? <Badge tone="ok">Free</Badge> : <Badge>Offline</Badge>}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Panel title="Sales, last 14 days">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ left: 0, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--royal)" stopOpacity=".35" /><stop offset="1" stopColor="var(--royal)" stopOpacity="0" /></linearGradient>
                </defs>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} width={48} tickFormatter={v => `${Math.round(v / 1000)}k`} />
                <Tooltip contentStyle={{ background: 'var(--raised)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--ink)' }} formatter={v => [lkr(v), 'Sales']} />
                <Area type="monotone" dataKey="revenue" stroke="var(--royal)" strokeWidth={2.5} fill="url(#sales)" animationDuration={900} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Sales by category, 30 days">
          <div className="flex items-center gap-4">
            <div className="relative size-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={cats} dataKey="revenue" nameKey="category" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="none" animationDuration={900}>
                    {cats.map((c, i) => <Cell key={c.category} fill={PIE[i % PIE.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="flex-1 space-y-2 text-sm">
              {cats.map((c, i) => (
                <li key={c.category} className="flex items-center gap-2">
                  <span className="size-3 shrink-0 rounded-full" style={{ background: PIE[i % PIE.length] }} />
                  <span className="flex-1 whitespace-nowrap">{c.category}</span>
                  <span className="tnum pl-2 font-semibold">{c.share}%</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Top sellers, 30 days" action={<a href="#admin-reports" className="text-sm font-semibold text-royal">Full report</a>}>
          <ul className="space-y-3">
            {top.map((t, i) => (
              <li key={t.item}>
                <div className="flex justify-between gap-2 text-sm"><span className="font-semibold">{t.item}</span><span className="tnum text-muted">{t.kg} kg · {lkr(t.revenue)}</span></div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface">
                  <motion.div className={i === 0 ? 'h-full rounded-full bg-sun' : 'h-full rounded-full bg-royal'} initial={{ width: 0 }} animate={{ width: `${t.revenue / maxTop * 100}%` }} transition={{ duration: .8, delay: i * .06, ease: [0.22, 1, 0.36, 1] }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Latest orders" action={<a href="#admin-orders" className="text-sm font-semibold text-royal">All orders</a>}>
          <ul className="divide-y divide-line">
            {orders.slice(0, 6).map(o => (
              <li key={o.no} className="flex items-center gap-3 py-2.5">
                <span className="tnum w-12 text-sm text-muted">{time(o.createdAt)}</span>
                <span className="flex-1"><span className="font-semibold">{o.no}</span> <span className="text-sm text-muted">· {o.customer.name}{o.source === 'Phone' ? ' · Phone' : ''}</span></span>
                <span className="tnum hidden text-sm font-semibold sm:block">{lkr(o.total)}</span>
                <StatusBadge status={o.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}
