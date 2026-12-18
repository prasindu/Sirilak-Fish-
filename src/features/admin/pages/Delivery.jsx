import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { MapPin, Clock, Plus, Trash2, Pencil, CalendarX, Lock, LockOpen, Settings2 } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { upcomingSlots, hourLabel, FREE_DELIVERY_OVER } from '../../../data/catalog.js'
import { lkr, cls } from '../../../lib/format.js'
import { Badge, Button, Field, Input, Modal, Select } from '../../../components/ui/UI.jsx'
import { PageHead, Panel, th, td } from '../common.jsx'
import { Toggle } from './Riders.jsx'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6) // 6 AM to 10 PM
const slug = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// "7 to 10 AM", "10 AM to 1 PM", "4 to 7 PM"
function slotLabel(start, end) {
  const a = hourLabel(start), b = hourLabel(end)
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)} to ${b}` : `${a} to ${b}`
}

function Num({ value, onSave, label, prefix, suffix, max = 99999 }) {
  const [v, setV] = useState(String(value))
  const commit = () => { const n = Math.max(0, Math.min(max, Math.round(+v || 0))); setV(String(n)); if (n !== value) onSave(n) }
  return (
    <label className="inline-flex items-center gap-1.5">
      {prefix && <span className="text-xs text-muted">{prefix}</span>}
      <input aria-label={label} value={v} inputMode="numeric" onChange={e => setV(e.target.value.replace(/\D/g, ''))} onBlur={commit} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()}
        className="tnum h-9 w-20 rounded-lg border border-line bg-raised px-2 text-right outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
      {suffix && <span className="text-xs text-muted">{suffix}</span>}
    </label>
  )
}

export default function Delivery() {
  const { deliveryCfg: cfg, setDeliveryCfg, orders, toast } = useStore()
  const set = patch => setDeliveryCfg(c => ({ ...c, ...patch }))
  const [area, setArea] = useState(null) // area being added or edited
  const [slot, setSlot] = useState(null)
  const [del, setDel] = useState(null)

  const patchArea = (id, p) => set({ areas: cfg.areas.map(a => a.id === id ? { ...a, ...p } : a) })
  const patchTime = (id, p) => set({ times: cfg.times.map(t => t.id === id ? { ...t, ...p } : t) })

  const saveArea = a => {
    const name = a.name.trim(); if (!name) return
    if (a.isNew) {
      const id = slug(name) || `area-${Date.now()}`
      if (cfg.areas.some(x => x.id === id)) { toast('That area is already on the list'); return }
      set({ areas: [...cfg.areas, { id, name, fee: +a.fee || 0, active: true, lat: 6.9, lng: 79.9 }] })
      toast(`${name} added, fee ${lkr(+a.fee || 0)}`)
    } else { patchArea(a.id, { name, fee: +a.fee || 0 }); toast(`${name} saved`) }
    setArea(null)
  }
  const saveSlot = s => {
    if (+s.end <= +s.start) { toast('The slot must end after it starts', 'bad'); return }
    const t = { id: s.id || `t${Date.now().toString(36)}`, start: +s.start, end: +s.end, capacity: +s.capacity || 1, active: s.active ?? true }
    t.label = slotLabel(t.start, t.end)
    set({ times: s.id ? cfg.times.map(x => x.id === s.id ? t : x) : [...cfg.times, t] })
    toast(`${t.label} ${s.id ? 'saved' : 'added'}`); setSlot(null)
  }
  const removeItem = () => {
    if (del.kind === 'area') set({ areas: cfg.areas.filter(a => a.id !== del.id) })
    else set({ times: cfg.times.filter(t => t.id !== del.id) })
    toast(`${del.name} removed`); setDel(null)
  }
  const toggleClosed = s => {
    const closed = { ...cfg.closed }
    if (closed[s.key]) delete closed[s.key]; else closed[s.key] = true
    set({ closed }); toast(closed[s.key] ? `${s.dayLabel}, ${s.time} closed for new orders` : `${s.dayLabel}, ${s.time} open again`)
  }

  const slots = upcomingSlots()
  const days = [...new Set(slots.map(s => s.dayLabel))]
  const openAreas = cfg.areas.filter(a => a.active).length
  const times = [...cfg.times].sort((a, b) => a.start - b.start)
  const usedByOrders = id => orders.some(o => o.customer?.area === id)

  return (
    <>
      <PageHead title="Delivery setup" sub="Areas you deliver to, their fees, and the time slots customers can pick. Changes show in the shop at once." />

      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Badge tone="royal">{openAreas} of {cfg.areas.length} areas open</Badge>
        <Badge tone="royal">{times.filter(t => t.active).length} slots a day</Badge>
        <Badge tone="sun">Free delivery over {lkr(FREE_DELIVERY_OVER)}</Badge>
      </div>

      <div className="grid gap-4 2xl:grid-cols-[1.1fr_1fr]">
        <Panel title={<span className="flex items-center gap-2"><MapPin size={18} /> Areas and fees</span>}
          action={<Button size="sm" onClick={() => setArea({ isNew: true, name: '', fee: 300 })}><Plus size={16} /> Add area</Button>}>
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-surface"><tr><th className={cls(th, 'pl-5')}>Area</th><th className={th}>Delivery fee</th><th className={th}>Open</th><th className={th}></th></tr></thead>
              <tbody>
                {cfg.areas.map(a => (
                  <tr key={a.id} className={cls('border-t border-line', !a.active && 'opacity-55')}>
                    <td className={cls(td, 'pl-5 font-semibold')}>{a.name}</td>
                    <td className={td}><Num key={a.fee} value={a.fee} prefix="Rs" label={`Fee for ${a.name}`} onSave={n => { patchArea(a.id, { fee: n }); toast(`${a.name} fee is now ${lkr(n)}`) }} /></td>
                    <td className={td}><Toggle on={a.active} onChange={v => { patchArea(a.id, { active: v }); toast(v ? `Delivering to ${a.name} again` : `${a.name} hidden from customers`) }} label={`Deliver to ${a.name}`} /></td>
                    <td className={cls(td, 'pr-5 text-right')}>
                      <button type="button" onClick={() => setArea({ ...a })} className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={`Edit ${a.name}`}><Pencil size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title={<span className="flex items-center gap-2"><Clock size={18} /> Time slots</span>}
            action={<Button size="sm" onClick={() => setSlot({ start: 13, end: 16, capacity: 12 })}><Plus size={16} /> Add slot</Button>}>
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {times.map(t => (
                  <motion.li key={t.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
                    className={cls('flex flex-wrap items-center gap-3 rounded-2xl border border-line p-3', !t.active && 'opacity-55')}>
                    <span className="grid size-10 place-items-center rounded-xl bg-ice text-royal"><Clock size={17} /></span>
                    <span className="min-w-32 flex-1"><span className="block font-bold">{t.label}</span><span className="text-xs text-muted">{t.end - t.start} hours</span></span>
                    <Num key={t.capacity} value={t.capacity} max={200} suffix="orders" label={`Orders allowed in ${t.label}`} onSave={n => { patchTime(t.id, { capacity: n }); toast(`${t.label} now takes ${n} orders`) }} />
                    <Toggle on={t.active} onChange={v => patchTime(t.id, { active: v })} label={`Offer ${t.label}`} />
                    <button type="button" onClick={() => setSlot({ ...t })} className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink" aria-label={`Edit ${t.label}`}><Pencil size={15} /></button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Panel>

          <Panel title={<span className="flex items-center gap-2"><Settings2 size={18} /> Booking rules</span>}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Customers can book" hint="Today plus the days after">
                <Select value={cfg.daysAhead} onChange={e => { set({ daysAhead: +e.target.value }); toast('Booking window saved') }}>
                  {[1, 2, 3, 4, 5, 7].map(n => <option key={n} value={n}>{n === 1 ? 'Today only' : `${n} days ahead`}</option>)}
                </Select>
              </Field>
              <Field label="Stop taking orders" hint="Before a slot starts">
                <Select value={cfg.cutoffHours} onChange={e => { set({ cutoffHours: +e.target.value }); toast('Cut-off saved') }}>
                  {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} hour{n > 1 ? 's' : ''} before</option>)}
                </Select>
              </Field>
            </div>
            <p className="mb-2 mt-4 text-sm font-semibold">Days with no delivery</p>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((d, i) => {
                const on = cfg.closedWeekdays.includes(i)
                return <button type="button" key={d} aria-pressed={on} onClick={() => set({ closedWeekdays: on ? cfg.closedWeekdays.filter(x => x !== i) : [...cfg.closedWeekdays, i] })}
                  className={cls('h-9 min-w-14 rounded-full border px-3 text-sm font-semibold transition', on ? 'border-bad bg-bad text-white' : 'border-line hover:bg-surface')}>{d}</button>
              })}
            </div>
          </Panel>
        </div>
      </div>

      <Panel className="mt-4" title={<span className="flex items-center gap-2"><CalendarX size={18} /> Bookings by slot</span>}>
        <p className="-mt-2 mb-4 text-sm text-muted">Close a slot when the team is short, or open it again. A slot fills up by itself when it reaches its order limit.</p>
        {!days.length && <p className="text-muted">No delivery days in the booking window. Check the rules above.</p>}
        <div className="grid gap-4 lg:grid-cols-3">
          {days.map(d => (
            <div key={d}>
              <p className="mb-2 font-bold">{d}</p>
              <ul className="space-y-2">
                {slots.filter(s => s.dayLabel === d).map(s => {
                  const pct = Math.min(100, s.booked / Math.max(1, s.capacity) * 100)
                  const state = s.closedByStaff ? ['Closed by staff', 'bad'] : s.full ? ['Full', 'bad'] : !s.open ? ['Past cut-off', 'neutral'] : ['Open', 'ok']
                  return (
                    <li key={s.id} className="rounded-2xl border border-line p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{s.time}</span>
                        <Badge tone={state[1]}>{state[0]}</Badge>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface"><motion.div className={cls('h-full rounded-full', pct >= 100 ? 'bg-bad' : pct >= 75 ? 'bg-sun' : 'bg-royal')} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: .6 }} /></div>
                        <span className="tnum text-xs text-muted">{s.booked}/{s.capacity}</span>
                      </div>
                      <button type="button" onClick={() => toggleClosed(s)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline">
                        {s.closedByStaff ? <><LockOpen size={14} /> Open again</> : <><Lock size={14} /> Close this slot</>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </Panel>

      <Modal open={!!area} onClose={() => setArea(null)} title={area?.isNew ? 'Add a delivery area' : `Edit ${area?.name}`}>
        {area && (
          <form onSubmit={e => { e.preventDefault(); saveArea(area) }} className="space-y-4">
            <Field label="Area name"><Input value={area.name} onChange={e => setArea({ ...area, name: e.target.value })} placeholder="Piliyandala" required /></Field>
            <Field label="Delivery fee (Rs)" hint={`Free when the order is over ${lkr(FREE_DELIVERY_OVER)}`}><Input value={area.fee} inputMode="numeric" onChange={e => setArea({ ...area, fee: e.target.value.replace(/\D/g, '') })} /></Field>
            <div className="flex flex-wrap justify-between gap-2 pt-2">
              {!area.isNew ? <Button type="button" variant="ghost" className="text-bad" onClick={() => { setDel({ kind: 'area', id: area.id, name: area.name, inUse: usedByOrders(area.id) }); setArea(null) }}><Trash2 size={16} /> Remove</Button> : <span />}
              <div className="flex gap-2"><Button variant="ghost" type="button" onClick={() => setArea(null)}>Cancel</Button><Button type="submit">{area.isNew ? 'Add area' : 'Save'}</Button></div>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!slot} onClose={() => setSlot(null)} title={slot?.id ? `Edit ${slot.label}` : 'Add a time slot'}>
        {slot && (
          <form onSubmit={e => { e.preventDefault(); saveSlot(slot) }} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starts"><Select value={slot.start} onChange={e => setSlot({ ...slot, start: +e.target.value })}>{HOURS.map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}</Select></Field>
              <Field label="Ends"><Select value={slot.end} onChange={e => setSlot({ ...slot, end: +e.target.value })}>{HOURS.map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}</Select></Field>
            </div>
            <Field label="Most orders in this slot" hint="The slot shows as full after this"><Input value={slot.capacity} inputMode="numeric" onChange={e => setSlot({ ...slot, capacity: e.target.value.replace(/\D/g, '') })} /></Field>
            <p className="rounded-xl bg-surface px-4 py-3 text-sm">Customers will see <b>{+slot.end > +slot.start ? slotLabel(+slot.start, +slot.end) : '…'}</b></p>
            <div className="flex flex-wrap justify-between gap-2 pt-2">
              {slot.id ? <Button type="button" variant="ghost" className="text-bad" onClick={() => { setDel({ kind: 'slot', id: slot.id, name: slot.label }); setSlot(null) }}><Trash2 size={16} /> Remove</Button> : <span />}
              <div className="flex gap-2"><Button variant="ghost" type="button" onClick={() => setSlot(null)}>Cancel</Button><Button type="submit">{slot.id ? 'Save' : 'Add slot'}</Button></div>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!del} onClose={() => setDel(null)} title={`Remove ${del?.name}?`}>
        <p className="text-muted">{del?.kind === 'area'
          ? (del?.inUse ? 'Old orders keep this area name. Customers can no longer choose it. To stop it for a while, turn it off instead.' : 'Customers can no longer choose this area.')
          : 'Customers can no longer book this slot. Orders already in it stay as they are.'}</p>
        <div className="mt-6 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDel(null)}>Keep</Button><Button variant="danger" onClick={removeItem}>Remove</Button></div>
      </Modal>
    </>
  )
}
