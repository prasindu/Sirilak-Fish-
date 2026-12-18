import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Search, UserPlus, Plus, Trash2, Check } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { CUTS, AREAS, areaById, upcomingSlots, lineItem, priceAfterDiscount, PAYMENT_METHODS, FREE_DELIVERY_OVER } from '../../../data/catalog.js'
import { lkr, kg, cls } from '../../../lib/format.js'
import { go } from '../../../app/router.js'
import { Button, Field, Input, Select } from '../../../components/ui/UI.jsx'
import { PageHead, Panel } from '../common.jsx'

export default function PhoneOrder() {
  const { orders, placeOrder, staff, toast, products, productById } = useStore()
  const PRODUCTS = products.filter(p => p.active)
  const [q, setQ] = useState('')
  const [c, setC] = useState({ name: '', phone: '', email: '', address: '', area: '', loc: '' })
  const [items, setItems] = useState([])
  const [pick, setPick] = useState({ productId: PRODUCTS[0].id, cut: PRODUCTS[0].cuts[0], weight: 1 })
  const slots = upcomingSlots().filter(s => s.open && !s.full)
  const [slotId, setSlotId] = useState(slots[0]?.id)
  const [pay, setPay] = useState('COD')
  const [err, setErr] = useState('')

  // Known customers, from past orders
  const customers = useMemo(() => {
    const m = new Map()
    for (const o of orders) if (!m.has(o.customer.phone)) m.set(o.customer.phone, { ...o.customer, count: 0 })
    for (const o of orders) m.get(o.customer.phone).count++
    return [...m.values()]
  }, [orders])
  const matches = q.length >= 2 ? customers.filter(x => `${x.name} ${x.phone}`.toLowerCase().includes(q.toLowerCase())).slice(0, 5) : []

  const p = productById[pick.productId]
  const lines = items.map(i => lineItem(productById[i.productId], i.cut, i.weight))
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
  const fee = c.area ? (subtotal >= FREE_DELIVERY_OVER ? 0 : areaById[c.area].fee) : 0

  const addItem = () => setItems(it => [...it, { ...pick, key: Date.now() }])
  const submit = () => {
    if (!c.name || !c.phone || !c.address || !c.area) return setErr('Fill in the customer name, phone, address and area.')
    if (!items.length) return setErr('Add at least one item.')
    const slot = slots.find(s => s.id === slotId)
    const m = c.loc.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/)
    const area = areaById[c.area]
    const order = placeOrder({
      customer: { name: c.name, phone: c.phone, email: c.email, address: c.address, area: c.area, lat: m ? +m[1] : area.lat, lng: m ? +m[2] : area.lng, locationSource: m ? 'Entered by staff' : 'Area centre' },
      slot: { date: slot.date, time: slot.time }, payment: { method: pay, status: 'Pending' }, source: 'Phone', items: lines, by: staff?.name || 'Staff',
    })
    toast(`Phone order ${order.no} created`)
    go('admin-orders')
  }

  return (
    <>
      <PageHead title="New phone order" sub="For customers who call. It follows the same flow as web orders and is marked Phone in reports." />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Panel title="1. Customer">
            <div className="relative">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search existing customer by name or phone" className="pl-11" aria-label="Search customer" />
            </div>
            <AnimatePresence>
              {matches.length > 0 && (
                <motion.ul initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 overflow-hidden rounded-2xl border border-line">
                  {matches.map(m => (
                    <li key={m.phone}><button onClick={() => { setC({ name: m.name, phone: m.phone, email: m.email || '', address: m.address, area: m.area, loc: `${m.lat}, ${m.lng}` }); setQ('') }} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-surface">
                      <span><span className="font-semibold">{m.name}</span><span className="block text-sm text-muted">{m.phone} · {areaById[m.area]?.name}</span></span>
                      <span className="text-xs text-muted">{m.count} orders</span>
                    </button></li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
            <p className="my-4 flex items-center gap-2 text-sm text-muted"><UserPlus size={16} /> Or enter a new customer</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name"><Input value={c.name} onChange={e => setC({ ...c, name: e.target.value })} /></Field>
              <Field label="Phone"><Input value={c.phone} onChange={e => setC({ ...c, phone: e.target.value })} inputMode="tel" /></Field>
              <Field label="Email (optional)"><Input value={c.email} onChange={e => setC({ ...c, email: e.target.value })} /></Field>
              <Field label="Area"><Select value={c.area} onChange={e => setC({ ...c, area: e.target.value })}><option value="">Choose area</option>{AREAS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</Select></Field>
              <Field label="Address" className="sm:col-span-2"><Input value={c.address} onChange={e => setC({ ...c, address: e.target.value })} /></Field>
              <Field label="Location (optional)" hint="Paste coordinates from Google Maps, like 6.8649, 79.8997" className="sm:col-span-2"><Input value={c.loc} onChange={e => setC({ ...c, loc: e.target.value })} /></Field>
            </div>
          </Panel>

          <Panel title="2. Items">
            <div className="grid gap-3 sm:grid-cols-[2fr_1.4fr_1fr_auto] sm:items-end">
              <Field label="Fish"><Select value={pick.productId} onChange={e => { const np = productById[e.target.value]; setPick({ productId: np.id, cut: np.cuts[0], weight: pick.weight }) }}>{PRODUCTS.map(x => <option key={x.id} value={x.id}>{x.name} ({x.en}) · {lkr(priceAfterDiscount(x))}/kg</option>)}</Select></Field>
              <Field label="Cut"><Select value={pick.cut} onChange={e => setPick({ ...pick, cut: e.target.value })}>{p.cuts.map(x => <option key={x} value={x}>{CUTS[x].label}</option>)}</Select></Field>
              <Field label="Kg"><Input type="number" min="0.25" step="0.25" value={pick.weight} onChange={e => setPick({ ...pick, weight: +e.target.value })} /></Field>
              <Button className="h-12 rounded-xl" onClick={addItem}><Plus size={18} /> Add</Button>
            </div>
            <ul className="mt-4 space-y-2">
              <AnimatePresence initial={false}>
                {lines.map((l, i) => (
                  <motion.li key={items[i].key} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3 text-sm">
                    <span className="flex-1"><span className="font-semibold">{l.name}</span> · {kg(l.weight)} · {l.cutLabel}<span className="block text-muted">About {kg(l.netWeight)} net</span></span>
                    <span className="tnum font-semibold">{lkr(l.lineTotal)}</span>
                    <button onClick={() => setItems(it => it.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-full text-muted hover:bg-raised hover:text-bad" aria-label="Remove"><Trash2 size={16} /></button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {!items.length && <p className="mt-3 text-sm text-muted">No items yet.</p>}
          </Panel>
        </div>

        <Panel title="3. Delivery and payment" className="xl:sticky xl:top-6">
          <p className="mb-2 text-sm font-semibold">Slot</p>
          <div className="grid grid-cols-2 gap-2">
            {slots.slice(0, 6).map(s => (
              <button key={s.id} onClick={() => setSlotId(s.id)} className={cls('rounded-xl border px-2 py-2 text-sm font-semibold', slotId === s.id ? 'border-royal bg-ice text-royal' : 'border-line hover:border-royal')}>{s.dayLabel}<span className="block text-xs font-medium text-muted">{s.time}</span></button>
            ))}
          </div>
          <Field label="Payment" className="mt-4"><Select value={pay} onChange={e => setPay(e.target.value)}>{PAYMENT_METHODS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</Select></Field>
          <div className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-muted"><span>Subtotal</span><span className="tnum">{lkr(subtotal)}</span></div>
            <div className="flex justify-between text-muted"><span>Delivery</span><span className="tnum">{c.area ? (fee ? lkr(fee) : 'Free') : 'Choose area'}</span></div>
            <div className="flex justify-between pt-1 text-lg font-bold"><span>Total</span><span className="tnum">{lkr(subtotal + fee)}</span></div>
          </div>
          {err && <p className="mt-3 text-sm text-bad">{err}</p>}
          <Button size="lg" className="mt-4 w-full" onClick={submit}><Check size={18} /> Confirm phone order</Button>
          <p className="mt-2 text-center text-xs text-muted">The customer gets the same SMS and email as a web order.</p>
        </Panel>
      </div>
    </>
  )
}
