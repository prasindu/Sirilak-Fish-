import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Phone, MessageCircle, MapPin, Clock, Navigation, Send, Check, ChevronDown } from 'lucide-react'
import { SITE } from '../../../data/site.js'
import { cls } from '../../../lib/format.js'


// Shop hours in Sri Lanka time (placeholder hours from site.js: 6 AM to 8 PM).
const OPEN = 6, CLOSE = 20
function useOpenNow() {
  const get = () => {
    const h = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Colombo' }).format(new Date()))
    return h >= OPEN && h < CLOSE
  }
  const [open, setOpen] = useState(get)
  useEffect(() => { const t = setInterval(() => setOpen(get()), 60000); return () => clearInterval(t) }, [])
  return open
}

const TOPICS = ['Place an order', 'Special cut', 'Bulk or event order', 'Feedback']

function MessageForm() {
  const [topic, setTopic] = useState(TOPICS[0])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [msg, setMsg] = useState('')
  const [via, setVia] = useState('Call')
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(null)

  const digits = phone.replace(/\D/g, '')
  const errors = {
    name: !name.trim() && 'Add your name.',
    phone: !/^(0\d{9}|94\d{9})$/.test(digits) && 'Enter a Sri Lankan number, like 077 123 4567.',
    msg: msg.trim().length < 5 && 'Tell us a little about what you need.',
  }
  const ok = !errors.name && !errors.phone && !errors.msg
  const submit = e => {
    e.preventDefault(); setTried(true)
    if (!ok) return
    setSent({ name: name.trim().split(' ')[0], via, phone })
    setName(''); setPhone(''); setMsg(''); setTried(false)
  }
  const field = 'w-full rounded-xl border border-[var(--l-line)] bg-[var(--l-bg)] px-4 text-[var(--l-ink)] outline-none transition placeholder:text-[var(--l-faint)] focus:border-[#344a92] focus:ring-4 focus:ring-[#344a92]/15'

  return (
    <div className="relative bg-[var(--l-card)] p-8 text-[var(--l-ink)] sm:p-12">
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div key="done" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} role="status"
            className="flex min-h-[460px] flex-col items-center justify-center text-center">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 18, delay: .1 }}
              className="grid size-20 place-items-center rounded-full bg-[#2e9e6b] text-white"><Check size={40} strokeWidth={3} /></motion.span>
            <h3 className="mt-6 text-2xl font-extrabold text-[var(--l-head)]">Message sent</h3>
            <p className="mt-2 max-w-sm text-[var(--l-muted)]">
              Thanks, {sent.name}. We’ll {sent.via === 'Call' ? 'call you' : 'WhatsApp you'} on {sent.phone} within 30 minutes during shop hours.
            </p>
            <button onClick={() => setSent(null)} className="mt-7 inline-flex h-11 items-center rounded-full px-5 font-semibold text-[var(--l-accent)] ring-1 ring-[var(--l-line)] transition hover:bg-[var(--l-chip)]">Send another message</button>
            <p className="mt-4 text-xs text-[var(--l-faint)]">Demo: nothing is really sent.</p>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h3 className="text-[1.7rem] font-extrabold leading-tight text-[var(--l-head)]">Send us a message</h3>
            <p className="mt-1 text-[15px] text-[var(--l-muted)]">We reply within 30 minutes during shop hours.</p>

            <label className="mt-8 block">
              <span className="text-sm font-semibold text-[var(--l-head)]">Topic</span>
              <span className="relative mt-2 block">
                <select value={topic} onChange={e => setTopic(e.target.value)} className={cls(field, 'h-12 appearance-none pr-10')}>
                  {TOPICS.map(t => <option key={t}>{t}</option>)}
                </select>
                <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--l-faint)]" />
              </span>
            </label>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-[var(--l-head)]">Name</span>
                <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" className={cls(field, 'mt-2 h-12')} aria-invalid={!!(tried && errors.name)} />
                {tried && errors.name && <span className="mt-1 block text-sm text-[#c2410c]">{errors.name}</span>}
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-[var(--l-head)]">Phone</span>
                <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="077 123 4567" className={cls(field, 'tnum mt-2 h-12')} aria-invalid={!!(tried && errors.phone)} />
                {tried && errors.phone && <span className="mt-1 block text-sm text-[#c2410c]">{errors.phone}</span>}
              </label>
            </div>

            <label className="mt-5 block">
              <span className="text-sm font-semibold text-[var(--l-head)]">Message</span>
              <textarea value={msg} onChange={e => setMsg(e.target.value)} rows={4}
                placeholder={topic === 'Special cut' ? 'Which fish, and how should we cut it?' : topic === 'Bulk or event order' ? 'How many kg, which fish and for what date?' : topic === 'Feedback' ? 'Tell us what went well or what we can do better.' : 'What would you like to order?'}
                className={cls(field, 'mt-2 resize-none py-3 leading-relaxed')} aria-invalid={!!(tried && errors.msg)} />
              {tried && errors.msg && <span className="mt-1 block text-sm text-[#c2410c]">{errors.msg}</span>}
            </label>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--l-line)] pt-6">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-semibold text-[var(--l-head)]">Reply by</span>
                <div className="flex rounded-full bg-[var(--l-chip)] p-1" role="radiogroup" aria-label="Reply by">
                  {['Call', 'WhatsApp'].map(v => (
                    <button key={v} type="button" role="radio" aria-checked={via === v} onClick={() => setVia(v)}
                      className={cls('h-9 rounded-full px-4 font-semibold transition', via === v ? 'bg-[var(--l-card)] text-[var(--l-head)] shadow-sm' : 'text-[var(--l-muted)]')}>{v}</button>
                  ))}
                </div>
              </div>
              <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#344a92] px-7 font-bold text-white transition hover:bg-[#2b3e7c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344a92]">
                <Send size={17} /> Send message
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Contact() {
  const open = useOpenNow()
  const wa = `https://wa.me/${SITE.whatsappIntl}?text=${encodeURIComponent('Hello Sirilak Sea Food, I would like to order fish.')}`
  const tel = `tel:${SITE.phone.replace(/\s/g, '')}`
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}`
  const rows = [
    [Phone, 'Phone', SITE.phone, tel, false],
    [MessageCircle, 'WhatsApp', SITE.whatsapp, wa, true],
    [MapPin, 'Shop', SITE.address, map, true],
    [Clock, 'Hours', SITE.openHours, null, false],
  ]

  return (
    <section id="land-contact" className="mx-auto max-w-[1200px] px-5 py-28 lg:px-10">
      <div className="grid overflow-hidden rounded-[2rem] ring-1 ring-[var(--l-line)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* left: who to reach, as a quiet list */}
        <div className="flex flex-col bg-[#0d1840] p-8 text-white sm:p-12">
          <h2 className="text-[clamp(2rem,3.6vw,2.8rem)] font-extrabold leading-[1.05]">Talk to us</h2>
          <p className="mt-3 max-w-sm text-[17px] leading-relaxed text-white/70">Order by phone, ask about today’s catch or arrange a special cut.</p>
          <dl className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {rows.map(([Icon, label, value, href, ext]) => (
              <div key={label} className="flex gap-4 py-5">
                <Icon size={20} className="mt-0.5 shrink-0 text-[#f2d022]" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-sm text-white/55">{label}</dt>
                  <dd className="mt-0.5 font-semibold leading-snug">
                    {href ? <a href={href} {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})} className="underline-offset-4 hover:text-[#f2d022] hover:underline">{value}</a> : value}
                  </dd>
                  {label === 'Hours' && <dd className="mt-0.5 text-white/70">{SITE.deliveryHours}</dd>}
                  {label === 'Hours' && (
                    <dd className={cls('mt-2 inline-flex items-center gap-2 text-sm', open ? 'text-[#7ee2b0]' : 'text-white/60')}>
                      <span className={cls('size-2 rounded-full', open ? 'bg-[#4ade80]' : 'bg-white/40')} />{open ? 'Open now' : 'Closed now'}
                    </dd>
                  )}
                </div>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex flex-wrap gap-3 pt-10">
            <a href={tel} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#f2d022] px-6 font-bold text-[#0d1840] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><Phone size={17} /> Call the shop</a>
            <a href={map} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold ring-1 ring-white/30 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"><Navigation size={16} /> Directions</a>
          </div>
        </div>

        {/* right: the message form */}
        <MessageForm />
      </div>
    </section>
  )
}
