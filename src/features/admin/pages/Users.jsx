import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Pencil, KeyRound, History, Trash2, Bike, UserPlus, Copy } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { ROLES } from '../../../data/catalog.js'
import { dt, cls } from '../../../lib/format.js'
import { Badge, Button, Field, Input, Modal, Select, Segmented } from '../../../components/ui/UI.jsx'
import { phoneOk, prettyPhone } from '../../../data/accounts.js'
import { PageHead, th, td } from '../common.jsx'

const MODULE_LABEL = { dashboard: 'Dashboard', orders: 'Orders', products: 'Products and labels', delivery: 'Delivery setup', phone: 'Phone orders', riders: 'Riders', reports: 'Reports', users: 'Staff and riders', themes: 'Themes', deliveries: 'Own deliveries' }
const VEHICLES = ['Motorbike', 'Three-wheeler', 'Chilled van']
// A readable temporary password, e.g. Sirilak-4821. The person changes it after the first sign-in.
const tempPassword = () => `Sirilak-${1000 + Math.floor(Math.random() * 9000)}`

export default function UsersPage() {
  const { users, setUsers, riders, setRiders, staff, toast } = useStore()
  const [edit, setEdit] = useState(null)
  const [hist, setHist] = useState(null)
  const [del, setDel] = useState(null)
  const [made, setMade] = useState(null) // new account details to hand over
  const [show, setShow] = useState('all')
  const isAdmin = staff?.role === 'Admin'
  // Managers look after staff and riders, but only an admin can add or change an admin.
  const canTouch = u => isAdmin || u.role !== 'Admin'
  const roles = Object.keys(ROLES).filter(r => r !== 'Rider' && (isAdmin || r !== 'Admin'))

  const save = u => {
    const email = u.email.trim().toLowerCase()
    if (!u.name.trim() || !/^\S+@\S+\.\S+$/.test(email)) { toast('Add a name and a valid email', 'bad'); return }
    if (u.phone && !phoneOk(u.phone)) { toast('The mobile number should look like 077 123 4567', 'bad'); return }
    if (users.some(x => x.id !== u.id && x.email.toLowerCase() === email)) { toast('Someone already uses that email', 'bad'); return }
    const isNew = !users.some(x => x.id === u.id)
    let rec = { ...u, email, name: u.name.trim() }
    if (u.role === 'Rider') {
      const vehicle = `${u.vehicleType} · ${(u.plate || '').toUpperCase() || 'no number'}`
      const riderId = u.riderId || `r${Date.now().toString(36)}`
      const rider = { id: riderId, name: rec.name, phone: prettyPhone(u.phone), vehicle, active: u.active, available: u.active }
      setRiders(rs => rs.some(r => r.id === riderId) ? rs.map(r => r.id === riderId ? { ...r, ...rider, available: u.active && r.available } : r) : [...rs, rider])
      rec = { ...rec, riderId }
    }
    const { vehicleType, plate, ...clean } = rec // eslint-disable-line no-unused-vars
    setUsers(us => isNew ? [...us, clean] : us.map(x => x.id === u.id ? { ...x, ...clean } : x))
    setEdit(null)
    if (isNew) setMade(clean); else toast(`${clean.name} saved`)
  }
  const startRider = () => setEdit({ id: `u${Date.now()}`, name: '', email: '', phone: '', role: 'Rider', vehicleType: 'Motorbike', plate: '', active: true, password: tempPassword(), logins: [] })
  const startStaff = () => setEdit({ id: `u${Date.now()}`, name: '', email: '', phone: '', role: 'Order staff', active: true, password: tempPassword(), logins: [] })
  const open = u => {
    const r = riders.find(x => x.id === u.riderId)
    const [vehicleType, plate] = (r?.vehicle || 'Motorbike · ').split(' · ')
    setEdit({ ...u, phone: u.phone || r?.phone || '', vehicleType, plate })
  }
  const list = users.filter(u => show === 'all' || (show === 'riders' ? u.role === 'Rider' : u.role !== 'Rider'))
  const count = { staff: users.filter(u => u.role !== 'Rider').length, riders: users.filter(u => u.role === 'Rider').length }

  return (
    <>
      <PageHead title="Staff and riders" sub="Add people, choose what they can open, and turn accounts off when someone leaves.">
        <Button variant="outline" onClick={startRider}><Bike size={18} /> Add rider</Button>
        <Button onClick={startStaff}><UserPlus size={18} /> Add staff</Button>
      </PageHead>

      <Segmented id="who" value={show} onChange={setShow} className="mb-4 max-w-md" options={[{ value: 'all', label: `Everyone (${users.length})` }, { value: 'staff', label: `Staff (${count.staff})` }, { value: 'riders', label: `Riders (${count.riders})` }]} />

      <div className="overflow-x-auto rounded-3xl border border-line bg-raised">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-line"><tr>{['Name', 'Role', 'Mobile', 'Last sign in', 'Status', ''].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {list.map(u => {
              const r = riders.find(x => x.id === u.riderId)
              return (
                <tr key={u.id} className={cls('border-b border-line last:border-0', !u.active && 'opacity-60')}>
                  <td className={td}><span className="font-semibold">{u.name}</span><span className="block text-muted">{u.email}</span></td>
                  <td className={td}><Badge tone={u.role === 'Admin' ? 'sun' : u.role === 'Rider' ? 'ok' : 'royal'}>{u.role}</Badge>{r && <span className="mt-1 block text-xs text-muted">{r.vehicle}</span>}</td>
                  <td className={cls(td, 'tnum text-muted')}>{u.phone ? prettyPhone(u.phone) : r?.phone || '—'}</td>
                  <td className={cls(td, 'tnum text-muted')}>{u.logins?.[0] ? dt(u.logins[0].at) : 'Never'}</td>
                  <td className={td}>{u.active ? <Badge tone="ok">Active</Badge> : <Badge>Turned off</Badge>}</td>
                  <td className={cls(td, 'text-right')}>
                    <div className="inline-flex gap-1">
                      <IconBtn label="Edit" disabled={!canTouch(u)} onClick={() => open(u)}><Pencil size={16} /></IconBtn>
                      <IconBtn label="New temporary password" disabled={!canTouch(u)} onClick={() => { const pw = tempPassword(); setUsers(us => us.map(x => x.id === u.id ? { ...x, password: pw } : x)); setMade({ ...u, password: pw, reset: true }) }}><KeyRound size={16} /></IconBtn>
                      <IconBtn label="Sign-in history" onClick={() => setHist(u)}><History size={16} /></IconBtn>
                      <IconBtn label="Delete" disabled={u.id === staff?.id || !canTouch(u)} onClick={() => setDel(u)}><Trash2 size={16} /></IconBtn>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <h2 className="mb-3 mt-10 font-sans text-lg font-bold">Role permissions</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(ROLES).map(([role, mods], i) => (
          <motion.div key={role} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} className="rounded-3xl border border-line bg-raised p-5">
            <p className="font-bold">{role}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">{mods.map(m => <li key={m}><Badge tone="royal">{MODULE_LABEL[m]}</Badge></li>)}</ul>
          </motion.div>
        ))}
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={users.some(x => x.id === edit?.id) ? `Edit ${edit?.name}` : edit?.role === 'Rider' ? 'Add a rider' : 'Add a staff member'}>
        {edit && (
          <form onSubmit={e => { e.preventDefault(); save(edit) }} className="space-y-4">
            <Field label="Full name"><Input value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} placeholder="Nimal Perera" required /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email (used to sign in)"><Input type="email" value={edit.email} onChange={e => setEdit({ ...edit, email: e.target.value })} placeholder="name@sirilak.lk" required /></Field>
              <Field label="Mobile number"><Input value={edit.phone || ''} inputMode="tel" onChange={e => setEdit({ ...edit, phone: e.target.value })} placeholder="077 123 4567" required={edit.role === 'Rider'} /></Field>
            </div>
            {edit.role === 'Rider' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Vehicle"><Select value={edit.vehicleType} onChange={e => setEdit({ ...edit, vehicleType: e.target.value })}>{VEHICLES.map(v => <option key={v}>{v}</option>)}</Select></Field>
                <Field label="Number plate"><Input value={edit.plate || ''} onChange={e => setEdit({ ...edit, plate: e.target.value })} placeholder="BFX-1209" /></Field>
              </div>
            ) : (
              <Field label="Role"><Select value={edit.role} onChange={e => setEdit({ ...edit, role: e.target.value })}>{roles.map(r => <option key={r}>{r}</option>)}</Select></Field>
            )}
            {edit.role !== 'Rider' && <p className="flex flex-wrap gap-1.5 text-sm">{(ROLES[edit.role] || []).map(m => <Badge key={m} tone="royal">{MODULE_LABEL[m]}</Badge>)}</p>}
            {!users.some(x => x.id === edit.id) && <Field label="Temporary password" hint="They change it after the first sign-in"><Input value={edit.password} onChange={e => setEdit({ ...edit, password: e.target.value })} /></Field>}
            <label className="flex items-center gap-3"><input type="checkbox" checked={edit.active} onChange={e => setEdit({ ...edit, active: e.target.checked })} className="size-5 accent-[var(--royal)]" /> Account active</label>
            <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" type="button" onClick={() => setEdit(null)}>Cancel</Button><Button type="submit">{users.some(x => x.id === edit.id) ? 'Save' : edit.role === 'Rider' ? 'Add rider' : 'Add staff member'}</Button></div>
          </form>
        )}
      </Modal>

      <Modal open={!!made} onClose={() => setMade(null)} title={made?.reset ? 'New temporary password' : `${made?.name} can sign in now`}>
        {made && <>
          <p className="text-muted">{made.reset ? 'Give this to them. The old password stops working.' : `Share these sign-in details with ${made.name.split(' ')[0]}. In the live system they also get an SMS and email.`}</p>
          <dl className="mt-4 space-y-2 rounded-2xl bg-surface p-4 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted">Sign in at</dt><dd className="font-semibold">{made.role === 'Rider' ? 'Rider app' : 'Staff dashboard'}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted">Email</dt><dd className="font-semibold">{made.email}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted">Password</dt><dd className="font-mono font-semibold">{made.password}</dd></div>
          </dl>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={async () => { try { await navigator.clipboard.writeText(`Sirilak sign in\nEmail: ${made.email}\nPassword: ${made.password}`); toast('Copied') } catch { toast('Copy was blocked by the browser', 'warn') } }}><Copy size={16} /> Copy</Button>
            <Button onClick={() => setMade(null)}>Done</Button>
          </div>
        </>}
      </Modal>

      <Modal open={!!hist} onClose={() => setHist(null)} title={`Sign-in history, ${hist?.name}`}>
        <ul className="divide-y divide-line">
          <AnimatePresence>
            {(hist?.logins || []).map((l, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .04 }} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span><span className="tnum font-semibold">{dt(l.at)}</span><span className="block text-muted">{l.device}</span></span>
                {l.ok ? <Badge tone="ok">Success</Badge> : <Badge tone="bad">Wrong password</Badge>}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {!hist?.logins?.length && <p className="text-muted">No sign-ins yet.</p>}
      </Modal>

      <Modal open={!!del} onClose={() => setDel(null)} title={`Delete ${del?.name}?`}>
        <p className="text-muted">Their sign-in stops working at once. Orders they handled keep their name in the history. You can turn the account off instead.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDel(null)}>Keep</Button>
          <Button variant="outline" onClick={() => { setUsers(us => us.map(x => x.id === del.id ? { ...x, active: false } : x)); if (del.riderId) setRiders(rs => rs.map(r => r.id === del.riderId ? { ...r, active: false, available: false } : r)); toast(`${del.name} turned off`); setDel(null) }}>Turn off</Button>
          <Button variant="danger" onClick={() => { setUsers(us => us.filter(x => x.id !== del.id)); if (del.riderId) setRiders(rs => rs.map(r => r.id === del.riderId ? { ...r, active: false, available: false } : r)); toast(`${del.name} deleted`); setDel(null) }}>Delete</Button>
        </div>
      </Modal>
    </>
  )
}

function IconBtn({ label, children, ...p }) {
  return <button {...p} aria-label={label} title={label} className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink disabled:opacity-30">{children}</button>
}
