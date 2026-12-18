import { motion } from 'framer-motion'
import { Lock, CreditCard, HelpCircle } from 'lucide-react'
import { Field, Input } from '../../../components/ui/UI.jsx'
import { VisaLogo, MastercardLogo } from '../../../components/brand/PayLogos.jsx'
import { cls } from '../../../lib/format.js'

// Standard card entry: number (spaced in fours, brand found from the first digits), name, expiry and CVV.
export const cardBrand = n => /^4/.test(n) ? 'visa' : /^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n) ? 'mastercard' : null
const luhn = n => { let s = 0; for (let i = 0; i < n.length; i++) { let d = +n[n.length - 1 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9 } s += d } return s % 10 === 0 }

export function checkCard(c) {
  const n = c.number.replace(/\D/g, ''), e = {}
  if (n.length < 16 || !luhn(n)) e.number = 'Enter a valid 16 digit card number.'
  else if (!cardBrand(n)) e.number = 'We accept Visa and Mastercard.'
  if (c.name.trim().length < 2) e.name = 'Enter the name as it is on the card.'
  const [mm, yy] = c.expiry.split('/').map(x => +x)
  const now = new Date(), cy = now.getFullYear() % 100, cm = now.getMonth() + 1
  if (!mm || mm > 12 || yy === undefined || isNaN(yy) || c.expiry.length < 5) e.expiry = 'Use MM/YY, like 08/28.'
  else if (yy < cy || (yy === cy && mm < cm)) e.expiry = 'This card has expired.'
  if (!/^\d{3}$/.test(c.cvv)) e.cvv = 'Enter the 3 digits on the back.'
  return e
}

export default function CardForm({ card, setCard, errors = {} }) {
  const n = card.number.replace(/\D/g, '')
  const brand = cardBrand(n)
  const set = (k, v) => setCard(c => ({ ...c, [k]: v }))
  const fmtNum = v => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
  const fmtExp = (v, prev) => { let d = v.replace(/\D/g, '').slice(0, 4); if (d.length === 1 && +d > 1) d = '0' + d; return d.length > 2 || (d.length === 2 && v.length > prev.length) ? `${d.slice(0, 2)}/${d.slice(2)}` : d }
  const shown = (fmtNum(n) || '•••• •••• •••• ••••').padEnd(19, '•')

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
      <div className="mt-4 grid gap-6 rounded-2xl border border-line bg-surface p-5 md:grid-cols-[minmax(0,1fr)_280px] md:items-center">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Card number" error={errors.number} className="sm:col-span-2">
            <div className="relative">
              <Input value={fmtNum(card.number)} onChange={e => set('number', e.target.value)} inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" className="tnum pr-16 tracking-wide" aria-invalid={!!errors.number} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2">{brand === 'visa' ? <VisaLogo className="h-6" /> : brand === 'mastercard' ? <MastercardLogo className="h-6" /> : <CreditCard size={20} className="text-muted" />}</span>
            </div>
          </Field>
          <Field label="Name on card" error={errors.name} className="sm:col-span-2">
            <Input value={card.name} onChange={e => set('name', e.target.value.toUpperCase())} autoComplete="cc-name" placeholder="AMAYA PERERA" aria-invalid={!!errors.name} />
          </Field>
          <Field label="Expiry date" error={errors.expiry}>
            <Input value={card.expiry} onChange={e => set('expiry', fmtExp(e.target.value, card.expiry))} inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" className="tnum" aria-invalid={!!errors.expiry} />
          </Field>
          <Field label={<span className="inline-flex items-center gap-1.5">Security code (CVV) <span title="The 3 digits on the back of your card"><HelpCircle size={14} className="text-muted" /></span></span>} error={errors.cvv}>
            <Input value={card.cvv} onChange={e => set('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))} type="password" inputMode="numeric" autoComplete="cc-csc" placeholder="•••" className="tnum" aria-invalid={!!errors.cvv} />
          </Field>
        </div>
        {/* the card as you type it */}
        <div aria-hidden="true" className="relative hidden aspect-[1.586] w-full overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#344a92,#0d1840)] p-5 text-white shadow-[0_20px_40px_-20px_rgba(13,24,64,.8)] md:block">
          <span className="absolute -right-10 -top-10 size-40 rounded-full bg-white/8" />
          <div className="flex items-start justify-between">
            <span className="h-7 w-10 rounded-md bg-[linear-gradient(135deg,#f6dd6b,#c9a227)]" />
            <span className="rounded bg-white px-1.5 py-1">{brand === 'mastercard' ? <MastercardLogo className="h-5" /> : <VisaLogo className={cls('h-5', !brand && 'opacity-40')} />}</span>
          </div>
          <p className="tnum mt-6 whitespace-nowrap text-[15px] font-semibold tracking-[.08em]">{shown}</p>
          <div className="mt-3 flex justify-between gap-3 text-[10px] uppercase">
            <span className="min-w-0 truncate"><span className="block text-white/55">Card holder</span><span className="text-[13px] font-semibold">{card.name || 'YOUR NAME'}</span></span>
            <span className="shrink-0 text-right"><span className="block text-white/55">Expires</span><span className="tnum text-[13px] font-semibold">{card.expiry || 'MM/YY'}</span></span>
          </div>
        </div>
        <p className="flex items-center gap-2 text-sm text-muted md:col-span-2"><Lock size={14} /> Card details go straight to the bank over an encrypted connection. Sirilak never stores your full card number.</p>
      </div>
    </motion.div>
  )
}
