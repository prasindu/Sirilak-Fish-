import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Phone, MapPin, CreditCard, ShieldCheck, Check, LocateFixed, Loader2, ExternalLink, Lock, Tag, UserRound } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { go } from '../../../app/router.js'
import { lkr, kg, cls, mapsLink } from '../../../lib/format.js'
import { PAYMENT_METHODS, upcomingSlots } from '../../../data/catalog.js'
import { Button, Field, Input, Modal } from '../../../components/ui/UI.jsx'
import { CardLogos } from '../../../components/brand/PayLogos.jsx'
import { DeliveryPicker } from '../components/Shop.jsx'
import CardForm, { checkCard } from '../components/CardForm.jsx'
import { ChangePhone } from '../../auth/Account.jsx'
import { prettyPhone } from '../../../data/accounts.js'

export default function Checkout() {
  const { cartLines, subtotal, deliveryFee, area, delivery, setDelivery, placeOrder, setCustomer, toast, promo, promoOk, promoDiscount, me, updateMe } = useStore()
  const total = subtotal + deliveryFee - promoDiscount
  // Checkout needs an account: name, phone and email come from it. The phone can be changed for this order (with a code).
  const [f, setF] = useState(() => ({ name: me?.name || '', phone: me?.phone || '', email: me?.email || '', address: me?.address || '', note: '' }))
  const [phoneOpen, setPhoneOpen] = useState(false)
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' })
  useEffect(() => { if (!me) go('login~checkout') }, [me])
  useEffect(() => { if (me?.area && !delivery.area) setDelivery(d => ({ ...d, area: me.area })) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [loc, setLoc] = useState(null)
  const [locState, setLocState] = useState('idle')
  const [pay, setPay] = useState('COD')
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState({})
  const [paying, setPaying] = useState(false)
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }))
  const slot = upcomingSlots().find(s => s.id === delivery.slot)

  if (!me) return null
  if (cartLines.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-4xl font-extrabold">Your cart is empty</h1>
        <p className="mt-3 text-muted">Add some fish first, then come back here to check out.</p>
        <Button className="mt-6" onClick={() => go('')}>Go to the shop</Button>
      </div>
    )
  }

  const locate = () => {
    if (!navigator.geolocation) { setLocState('fail'); return }
    setLocState('busy')
    navigator.geolocation.getCurrentPosition(
      pos => { setLoc({ lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5), how: 'GPS' }); setLocState('ok') },
      () => {
        // Fallback for the preview: use the centre of the chosen area
        if (area) { setLoc({ lat: area.lat, lng: area.lng, how: 'Area centre' }); setLocState('approx') } else setLocState('fail')
      },
      { timeout: 6000 },
    )
  }

  const submit = () => {
    const e = {}
    if (!f.name.trim()) e.name = 'Please enter your name'
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'This email does not look right'
    if (!area) e.area = 'Choose your delivery area'
    if (!slot) e.slot = 'Choose a delivery time'
    if (f.address.trim().length < 6) e.address = 'Enter your house number and street'
    if (!consent) e.consent = 'Please agree so we can deliver your order'
    if (pay === 'CARD') { const ce = checkCard(card); if (Object.keys(ce).length) e.card = ce }
    setErrors(e)
    if (Object.keys(e).length) {
      toast('Please check the highlighted fields', 'warn')
      document.querySelector('[data-err="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const finish = () => {
      const c = { accountId: me.id, name: f.name.trim(), phone: f.phone, email: f.email.trim(), address: f.address.trim(), area: area.id, lat: loc?.lat ?? area.lat, lng: loc?.lng ?? area.lng, locationSource: loc?.how || 'Area centre', note: f.note }
      const order = placeOrder({ customer: c, slot: { date: slot.date, time: slot.time }, payment: { method: pay, status: pay === 'COD' ? 'Pending' : 'Paid' } })
      setCustomer({ ...c, verified: true })
      if (!me.address) updateMe({ address: c.address, area: c.area })
      go(`order-${order.no}`)
    }
    if (pay === 'COD') finish()
    else { setPaying(true); setTimeout(() => { setPaying(false); finish() }, 2200) }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-8">
      <h1 className="text-4xl font-extrabold">Checkout</h1>
      <p className="mt-1 text-muted">Signed in as {me.name}. Not you? <a href="#account" className="font-semibold text-royal underline underline-offset-2">Switch account</a></p>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <Step n={1} icon={UserRound} title="Your details" done={f.name.trim()}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={errors.name}><Input data-err={!!errors.name} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
              <Field label="Email" hint="For your order confirmation" error={errors.email}><Input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-sm font-semibold">Mobile number</span>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-line bg-surface px-4">
                  <Phone size={17} className="text-muted" />
                  <span className="tnum flex-1 font-semibold">{prettyPhone(f.phone)}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-ok/12 px-2 py-0.5 text-xs font-semibold text-ok"><Check size={12} /> Verified</span>
                  <button type="button" onClick={() => setPhoneOpen(true)} className="text-sm font-semibold text-royal hover:underline">Change</button>
                </div>
                <span className="mt-1 block text-sm text-muted">The rider calls this number. Changing it sends a code to the new number.</span>
              </div>
            </div>
          </Step>

          <Step n={2} icon={MapPin} title="Delivery" done={area && slot && f.address.length > 5}>
            <div data-err={!!(errors.area || errors.slot)}>
              <DeliveryPicker compact />
              {(errors.area || errors.slot) && <p className="mt-2 text-sm text-bad">{errors.area || errors.slot}</p>}
            </div>
            <div className="mt-4 grid gap-4">
              <Field label="Address" hint="House number, street and a landmark the rider can find" error={errors.address}>
                <textarea data-err={!!errors.address} value={f.address} onChange={set('address')} rows={2} autoComplete="street-address" placeholder="12/4, Temple Road, near the Keells" className="w-full rounded-xl border border-line bg-raised px-4 py-3 outline-none focus:border-royal focus:ring-4 focus:ring-royal/15" />
              </Field>
              <div className="rounded-2xl border border-dashed border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Pin your location</p>
                    <p className="text-sm text-muted">Helps the rider find you. Used only for this delivery.</p>
                  </div>
                  <Button variant="outline" onClick={locate} disabled={locState === 'busy'}>
                    {locState === 'busy' ? <Loader2 size={18} className="animate-spin" /> : <LocateFixed size={18} />} Use my location
                  </Button>
                </div>
                <AnimatePresence>
                  {loc && (
                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-surface p-3 text-sm">
                      <MapPin size={16} className="text-royal" />
                      <span className="tnum">{loc.lat}, {loc.lng}</span>
                      <span className="text-muted">{locState === 'approx' ? 'Approximate, your browser did not share GPS' : 'From GPS'}</span>
                      <a href={mapsLink(loc.lat, loc.lng)} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 font-semibold text-royal">Check on Google Maps <ExternalLink size={14} /></a>
                    </motion.div>
                  )}
                </AnimatePresence>
                {locState === 'fail' && <p className="mt-2 text-sm text-warn">We could not get your location. Choose your area above and we’ll use your address.</p>}
              </div>
              <Field label="Note for the rider (optional)"><Input value={f.note} onChange={set('note')} placeholder="Call when near the gate" /></Field>
            </div>
          </Step>

          <Step n={3} icon={CreditCard} title="Payment">
            <div className="grid gap-2">
              {PAYMENT_METHODS.map(m => (
                <label key={m.id} className={cls('flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition', pay === m.id ? 'border-royal bg-ice' : 'border-line hover:border-royal/60')}>
                  <input type="radio" name="pay" value={m.id} checked={pay === m.id} onChange={() => setPay(m.id)} className="size-5 accent-[var(--royal)]" />
                  <span className="flex-1"><span className="block font-bold">{m.label}</span><span className="text-sm text-muted">{m.note}</span></span>
                  {m.cards && <CardLogos className="h-6 sm:h-7" />}
                  {m.id !== 'COD' && <Lock size={16} className="text-muted" />}
                </label>
              ))}
            </div>
            <AnimatePresence>{pay === 'CARD' && <div data-err={!!errors.card}><CardForm card={card} setCard={c => { setCard(c); setErrors(e => ({ ...e, card: null })) }} errors={errors.card || {}} /></div>}</AnimatePresence>
          </Step>

          <label data-err={!!errors.consent} className={cls('flex cursor-pointer gap-3 rounded-2xl border p-4', errors.consent ? 'border-bad' : 'border-line')}>
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--royal)]" />
            <span className="text-sm">I agree that Sirilak uses my name, phone, address and location to deliver this order, as set out in the <a href="#privacy" target="_blank" className="font-semibold text-royal underline underline-offset-2">privacy policy</a>. We never sell your data.
              {errors.consent && <span className="mt-1 block text-bad">{errors.consent}</span>}</span>
          </label>
        </div>

        <aside className="rounded-3xl border border-line bg-raised p-5 lg:sticky lg:top-24">
          <h2 className="font-sans text-lg font-bold">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {cartLines.map(l => (
              <li key={l.productId + l.cut} className="flex justify-between gap-3 text-sm">
                <span><span className="font-semibold">{l.name}</span> · {kg(l.weight)}<span className="block text-muted">{l.cutLabel}, about {kg(l.netWeight)} net</span></span>
                <span className="tnum font-semibold">{lkr(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <PromoBox />
          <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-muted"><span>Subtotal</span><span className="tnum font-semibold text-ink">{lkr(subtotal)}</span></div>
            <div className="flex justify-between text-muted"><span>Delivery {area ? `to ${area.name}` : ''}</span><span className="tnum font-semibold text-ink">{area ? (deliveryFee ? lkr(deliveryFee) : 'Free') : 'Choose area'}</span></div>
            {promo && <div className={cls('flex justify-between', promoOk ? 'text-ok' : 'text-muted')}><span>Promo {promo.code}{!promoOk && ` (needs ${lkr(promo.minOrder)})`}</span><span className="tnum font-semibold">{promoOk ? `− ${lkr(promoDiscount)}` : '—'}</span></div>}
            {slot && <div className="flex justify-between text-muted"><span>When</span><span className="font-semibold text-ink">{slot.dayLabel}, {slot.time}</span></div>}
            <div className="flex justify-between pt-2 text-lg font-bold"><span>Total</span><span className="tnum">{lkr(total)}</span></div>
          </div>
          <Button size="lg" className="mt-5 w-full" onClick={submit}>{pay === 'COD' ? 'Place order' : `Pay ${lkr(total)}`}</Button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck size={14} /> Secure checkout over HTTPS</p>
        </aside>
      </div>

      <Modal open={paying} onClose={() => {}} title={pay === 'CARD' ? 'Processing your payment' : `Paying with ${pay}`}>
        <div className="flex flex-col items-center py-6 text-center">
          <Loader2 size={44} className="animate-spin text-royal" />
          <p className="mt-4 font-semibold">{pay === 'CARD' ? `Charging ${lkr(total)} to the card ending ${card.number.replace(/\D/g, '').slice(-4)}` : `Connecting to ${pay}…`}</p>
          <p className="mt-1 text-sm text-muted">{pay === 'CARD' ? 'Please don’t close this page. Demo: no money is taken.' : `Demo only. The live shop opens the ${PAYMENT_METHODS.find(m => m.id === pay)?.label} secure payment page here.`}</p>
        </div>
      </Modal>
      <ChangePhone open={phoneOpen} onClose={() => setPhoneOpen(false)} current={f.phone} anyNumber onChanged={p => { setF(x => ({ ...x, phone: p })); toast('Number confirmed for this order') }} />
    </div>
  )
}

function PromoBox() {
  const { promo, setPromo, applyPromo } = useStore()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  if (promo) return (
    <div className="mt-4 flex items-center justify-between rounded-2xl border border-dashed border-ok/50 bg-ok/8 px-4 py-3 text-sm">
      <span className="flex items-center gap-2 font-semibold text-ok"><Tag size={15} /> {promo.code} applied, {promo.percent}% off</span>
      <button onClick={() => setPromo(null)} className="text-muted underline">Remove</button>
    </div>
  )
  return (
    <form className="mt-4" onSubmit={e => { e.preventDefault(); if (code.trim()) setErr(applyPromo(code) || '') }}>
      <div className="flex gap-2">
        <Input value={code} onChange={e => { setCode(e.target.value); setErr('') }} placeholder="Promo code" aria-label="Promo code" className="h-11 uppercase" />
        <Button type="submit" variant="ghost" className="h-11 shrink-0">Apply</Button>
      </div>
      {err && <p className="mt-1.5 text-sm text-bad">{err}</p>}
    </form>
  )
}

function Step({ n, icon: Icon, title, done, children }) {
  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * .06 }} className="rounded-3xl border border-line bg-raised p-5 sm:p-6">
      <h2 className="mb-5 flex items-center gap-3 font-sans text-xl font-bold">
        <span className={cls('grid size-9 place-items-center rounded-full text-sm transition-colors', done ? 'bg-ok text-white' : 'bg-royal text-on-royal')}>
          <AnimatePresence mode="wait" initial={false}>
            {done ? <motion.span key="d" initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={16} /></motion.span> : <motion.span key="n" initial={{ scale: 0 }} animate={{ scale: 1 }}>{n}</motion.span>}
          </AnimatePresence>
        </span>
        <Icon size={18} className="text-muted" /> {title}
      </h2>
      {children}
    </motion.section>
  )
}

