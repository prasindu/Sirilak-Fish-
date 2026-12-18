import { motion } from 'framer-motion'
import { useState } from 'react'
import { Plus, Pencil, Bike, Phone } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { Badge, Button, Field, Input, Modal } from '../../../components/ui/UI.jsx'
import { PageHead } from '../common.jsx'
import { riderLoad } from './Orders.jsx'
import { cls } from '../../../lib/format.js'

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cls('relative h-7 w-12 shrink-0 rounded-full transition-colors', on ? 'bg-ok' : 'bg-line')}>
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={cls('absolute top-1 size-5 rounded-full bg-white shadow', on ? 'right-1' : 'left-1')} />
    </button>
  )
}
export { Toggle }

export default function Riders() {
  const { riders, setRiders, orders, toast } = useStore()
  const [edit, setEdit] = useState(null)
  const save = r => {
    if (!r.name || !r.phone) return
    setRiders(rs => rs.some(x => x.id === r.id) ? rs.map(x => x.id === r.id ? r : x) : [...rs, r])
    toast(`${r.name} saved`); setEdit(null)
  }
  const patch = (id, p) => setRiders(rs => rs.map(r => r.id === id ? { ...r, ...p } : r))

  return (
    <>
      <PageHead title="Riders" sub="Add riders, set who is working today and see their current load.">
        <Button onClick={() => setEdit({ id: `r${Date.now()}`, name: '', phone: '', vehicle: '', active: true, available: true })}><Plus size={18} /> Add rider</Button>
      </PageHead>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {riders.map((r, i) => {
          const load = riderLoad(orders, r.id)
          const done = orders.filter(o => o.riderId === r.id && o.status === 'Delivered').length
          return (
            <motion.div key={r.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} className={cls('rounded-3xl border border-line bg-raised p-5', !r.active && 'opacity-60')}>
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ice text-royal"><Bike /></span>
                <div className="flex-1">
                  <p className="text-lg font-bold leading-tight">{r.name}</p>
                  <p className="text-sm text-muted">{r.vehicle}</p>
                  <p className="tnum mt-1 flex items-center gap-1.5 text-sm"><Phone size={13} /> {r.phone}</p>
                </div>
                <button onClick={() => setEdit(r)} className="grid size-10 place-items-center rounded-full hover:bg-surface" aria-label={`Edit ${r.name}`}><Pencil size={16} /></button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-2xl bg-surface p-2"><p className="tnum text-2xl font-extrabold">{load}</p><p className="text-xs text-muted">Active now</p></div>
                <div className="rounded-2xl bg-surface p-2"><p className="tnum text-2xl font-extrabold">{done}</p><p className="text-xs text-muted">Delivered, 30 days</p></div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-4 text-sm">
                <span className="flex items-center gap-2"><Toggle on={r.available && r.active} onChange={v => patch(r.id, { available: v })} label="Available today" /> Available</span>
                <span className="flex items-center gap-2">{r.active ? <Badge tone="ok">Active</Badge> : <Badge>Inactive</Badge>}<Button size="sm" variant="ghost" onClick={() => patch(r.id, { active: !r.active, available: !r.active && r.available })}>{r.active ? 'Deactivate' : 'Activate'}</Button></span>
              </div>
            </motion.div>
          )
        })}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.name ? `Edit ${edit.name}` : 'Add rider'}>
        {edit && (
          <form onSubmit={e => { e.preventDefault(); save(edit) }} className="space-y-4">
            <Field label="Name"><Input value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} required /></Field>
            <Field label="Phone"><Input value={edit.phone} onChange={e => setEdit({ ...edit, phone: e.target.value })} required inputMode="tel" /></Field>
            <Field label="Vehicle" hint="Type and number plate"><Input value={edit.vehicle} onChange={e => setEdit({ ...edit, vehicle: e.target.value })} placeholder="Motorbike · CAB-1234" /></Field>
            <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" type="button" onClick={() => setEdit(null)}>Cancel</Button><Button type="submit">Save rider</Button></div>
          </form>
        )}
      </Modal>
    </>
  )
}
