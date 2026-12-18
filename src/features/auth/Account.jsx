import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { LogOut, Phone, Mail, MapPin, Package, ChevronRight, Check, Pencil } from 'lucide-react'
import { useStore } from '../../lib/store.jsx'
import { go } from '../../app/router.js'
import { Button, Field, Input, Modal, Select, StatusBadge } from '../../components/ui/UI.jsx'
import { AREAS } from '../../data/catalog.js'
import { digits, phoneOk, prettyPhone } from '../../data/accounts.js'
import { lkr, dshort } from '../../lib/format.js'
import { OtpStep } from './Otp.jsx'

// Change the mobile number: type the new one, then confirm it with a code.
export function ChangePhone({ open, onClose, onChanged, current, anyNumber }) {
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState('type')
  const [err, setErr] = useState('')
  const { findAccount, me } = useStore()
  useEffect(() => { if (open) { setPhone(''); setStep('type'); setErr('') } }, [open])
  const next = e => {
    e.preventDefault()
    if (!phoneOk(phone)) return setErr('Enter a mobile number like 077 123 4567.')
    if (digits(phone) === digits(current)) return setErr('This is already your number.')
    const other = !anyNumber && findAccount({ phone }); if (other && other.id !== me?.id) return setErr('Another account uses this number.')
    setStep('otp')
  }
  return (
    <Modal open={open} onClose={onClose} title={step === 'otp' ? 'Confirm your new number' : 'Change mobile number'}>
      {step === 'otp'
        ? <OtpStep phone={phone} title={null} onBack={() => setStep('type')} onVerified={() => { onChanged(digits(phone)); onClose() }} />
        : (
          <form onSubmit={next}>
            <p className="text-muted">Your current number is <span className="font-semibold text-ink">{prettyPhone(current)}</span>. We’ll send a code to the new number to confirm it.</p>
            <div className="mt-5"><Field label="New mobile number" error={err}><Input value={phone} onChange={e => { setPhone(e.target.value); setErr('') }} type="tel" inputMode="tel" autoComplete="tel" placeholder="077 123 4567" autoFocus /></Field></div>
            <Button type="submit" size="lg" className="mt-6 w-full">Send code</Button>
          </form>
        )}
    </Modal>
  )
}

export default function Account() {
  const { me, updateMe, signOut, orders, toast } = useStore()
  const [edit, setEdit] = useState(false)
  const [f, setF] = useState(null)
  const [phoneOpen, setPhoneOpen] = useState(false)
  useEffect(() => { if (!me) go('login~account') }, [me])
  if (!me) return null
  const mine = orders.filter(o => o.customer.accountId === me.id || digits(o.customer.phone) === me.phone).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const start = () => { setF({ name: me.name, email: me.email, address: me.address || '', area: me.area || '' }); setEdit(true) }
  const save = e => { e.preventDefault(); updateMe({ ...f, name: f.name.trim(), email: f.email.trim() }); setEdit(false); toast('Your details are saved') }

  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="grid size-16 place-items-center rounded-full bg-royal text-2xl font-bold text-on-royal">{me.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
          <div>
            <h1 className="text-4xl font-extrabold">Hi, {me.name.split(' ')[0]}</h1>
            <p className="text-muted">Member since {new Date(me.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => { signOut(); toast('You are signed out'); go('') }}><LogOut size={17} /> Sign out</Button>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section className="rounded-3xl border border-line bg-raised p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold">Your details</h2>
            {!edit && <button onClick={start} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"><Pencil size={14} /> Edit</button>}
          </div>
          {edit ? (
            <form onSubmit={save} className="mt-5 space-y-4">
              <Field label="Full name"><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
              <Field label="Email"><Input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
              <Field label="Address"><Input value={f.address} onChange={e => setF({ ...f, address: e.target.value })} placeholder="House number and street" /></Field>
              <Field label="Area"><Select value={f.area} onChange={e => setF({ ...f, area: e.target.value })}><option value="">Choose your area</option>{AREAS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</Select></Field>
              <div className="flex gap-2 pt-1"><Button type="submit">Save</Button><Button type="button" variant="ghost" onClick={() => setEdit(false)}>Cancel</Button></div>
            </form>
          ) : (
            <dl className="mt-4 divide-y divide-line">
              <Row icon={Phone} label="Mobile">
                <span className="flex items-center gap-2">{prettyPhone(me.phone)} <span className="inline-flex items-center gap-1 rounded-full bg-ok/12 px-2 py-0.5 text-xs font-semibold text-ok"><Check size={12} /> Verified</span></span>
                <button onClick={() => setPhoneOpen(true)} className="text-sm font-semibold text-royal hover:underline">Change</button>
              </Row>
              <Row icon={Mail} label="Email"><span>{me.email}</span></Row>
              <Row icon={MapPin} label="Delivery address"><span>{me.address ? `${me.address}${me.area ? `, ${AREAS.find(a => a.id === me.area)?.name}` : ''}` : <span className="text-muted">Not added yet</span>}</span></Row>
            </dl>
          )}
        </section>

        <section className="rounded-3xl border border-line bg-raised p-6">
          <h2 className="font-sans text-lg font-bold">Your orders</h2>
          {mine.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-surface p-8 text-center">
              <Package size={28} className="mx-auto text-muted" />
              <p className="mt-3 font-semibold">No orders yet</p>
              <p className="mt-1 text-sm text-muted">Your orders will show here with their delivery status.</p>
              <Button className="mt-5" onClick={() => go('shop')}>Start shopping</Button>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {mine.slice(0, 8).map((o, i) => (
                <motion.li key={o.no} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }}>
                  <a href={`#order-${o.no}`} className="flex items-center gap-4 py-3.5 hover:text-royal">
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{o.no}</span><span className="text-sm text-muted">{dshort(o.createdAt)}, {o.items.length} item{o.items.length > 1 ? 's' : ''}</span></span>
                    <StatusBadge status={o.status} />
                    <span className="tnum w-24 text-right font-semibold">{lkr(o.total)}</span>
                    <ChevronRight size={18} className="text-muted" />
                  </a>
                </motion.li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <ChangePhone open={phoneOpen} onClose={() => setPhoneOpen(false)} current={me.phone} onChanged={p => { updateMe({ phone: p }); toast('Your mobile number is changed') }} />
    </div>
  )
}

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex items-center gap-4 py-4">
      <Icon size={18} className="shrink-0 text-muted" />
      <div className="min-w-0 flex-1">
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="mt-0.5 flex flex-wrap items-center justify-between gap-2 font-semibold">{children}</dd>
      </div>
    </div>
  )
}
