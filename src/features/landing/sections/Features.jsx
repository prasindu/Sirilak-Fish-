import { motion } from 'framer-motion'
import { PhoneCall, MessageSquareText, FileSpreadsheet, ShieldCheck, Palette, LineChart } from 'lucide-react'

const ease = [0.22, 1, 0.36, 1]
const SWATCHES = [['#344a92', '#f2d022'], ['#0d1840', '#9fb3ff'], ['#0f766e', '#fde68a'], ['#7c2d12', '#fdba74']]

// Small pictures that show each feature instead of describing it.
const Pictures = {
  dashboard: () => (
    <div className="flex h-24 items-end gap-1.5" aria-hidden="true">
      {[38, 52, 44, 68, 60, 82, 74, 96].map((h, i) => (
        <motion.span key={i} className="flex-1 rounded-t-md bg-[#344a92]" style={{ opacity: .35 + i * .08 }}
          initial={{ height: 4 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ delay: i * .05, duration: .6, ease }} />
      ))}
    </div>
  ),
  phone: () => (
    <div className="space-y-2 text-sm" aria-hidden="true">
      <div className="flex items-center justify-between rounded-xl bg-[var(--l-chip)] px-3 py-2"><span className="font-semibold text-[var(--l-head)]">Kamal Perera</span><span className="text-[var(--l-muted)]">077 •••• 214</span></div>
      <div className="flex items-center justify-between rounded-xl bg-[var(--l-chip)] px-3 py-2"><span className="text-[var(--l-head)]">Thora, curry cut · 1.5 kg</span><span className="rounded-full bg-[#344a92] px-2 py-0.5 text-[11px] font-bold text-white">Phone</span></div>
    </div>
  ),
  sms: () => (
    <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: .2, ease }}
      className="max-w-[30ch] rounded-2xl rounded-bl-md bg-[#344a92] px-4 py-3 text-sm leading-snug text-white" aria-hidden="true">
      Sirilak Sea Food: Order SRL-10452 is confirmed. Rs 5,830, delivery today 4 to 7 PM.
    </motion.div>
  ),
  excel: () => (
    <div className="overflow-hidden rounded-xl ring-1 ring-[var(--l-line)] text-xs" aria-hidden="true">
      {[['Item', 'Kg', 'Sales'], ['Thora', '42.5', 'Rs 147,262'], ['Isso', '31.0', 'Rs 69,843'], ['Total', '73.5', 'Rs 217,105']].map((r, i) => (
        <div key={i} className={`grid grid-cols-[1.2fr_.6fr_1fr] gap-2 px-3 py-1.5 ${i === 0 ? 'bg-[#1d6f42] font-bold text-white' : i === 3 ? 'bg-[var(--l-chip)] font-bold text-[var(--l-head)]' : 'text-[var(--l-soft)]'}`}>
          {r.map(c => <span key={c} className="tnum truncate">{c}</span>)}
        </div>
      ))}
    </div>
  ),
  users: () => (
    <div className="flex flex-wrap gap-2 text-xs font-bold" aria-hidden="true">
      {['Admin', 'Manager', 'Order staff', 'Rider'].map((r, i) => <span key={r} className={`rounded-full px-3 py-1.5 ${i === 0 ? 'bg-[#f2d022] text-[#1b1f33]' : 'bg-[var(--l-chip)] text-[var(--l-head)]'}`}>{r}</span>)}
    </div>
  ),
  themes: () => (
    <div className="flex gap-2" aria-hidden="true">
      {SWATCHES.map(([a, b], i) => (
        <motion.span key={a} initial={{ scale: .6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * .07, type: 'spring', stiffness: 300, damping: 18 }}
          className="relative size-11 overflow-hidden rounded-full ring-2 ring-[var(--l-card)]" style={{ background: a }}>
          <span className="absolute bottom-0 right-0 size-5 rounded-tl-full" style={{ background: b }} />
        </motion.span>
      ))}
    </div>
  ),
}

const FEATURES = [
  ['dashboard', LineChart, 'Live dashboard', 'Today’s sales, orders, riders and top sellers on one screen.', 'lg:col-span-2'],
  ['phone', PhoneCall, 'Phone orders', 'Staff take a call, find the customer and place the order in seconds.', ''],
  ['sms', MessageSquareText, 'Email and SMS', 'Customers get the order number, items, total and delivery time.', ''],
  ['excel', FileSpreadsheet, 'Reports to Excel', 'Daily, item and category sales with date filters, one click to Excel.', 'lg:col-span-2'],
  ['users', ShieldCheck, 'Users and roles', 'Each person sees only what their role allows. Login history included.', ''],
  ['themes', Palette, 'Themes', 'Light, dark and brand themes, saved per person.', ''],
]

// "One system for the whole shop": what runs behind the shop, shown as a bento grid.
export default function Features() {
  return (
    <section id="land-system" className="mx-auto max-w-[1200px] px-5 pt-24">
      <div className="max-w-2xl">
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] text-[var(--l-head)]">One system for the whole shop</h2>
        <p className="mt-3 text-lg text-[var(--l-muted)]">The online shop, the counter, the phone and the riders all work from the same orders.</p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(([key, Icon, title, text, span], i) => {
          const Pic = Pictures[key]
          return (
            <motion.article key={key} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ delay: (i % 3) * .06, duration: .6, ease }}
              className={`flex flex-col gap-5 rounded-[24px] bg-[var(--l-card)] p-6 ring-1 ring-[var(--l-line)] ${span}`}>
              <div className="min-h-24"><Pic /></div>
              <div className="mt-auto">
                <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--l-head)]"><Icon size={18} className="text-[#344a92] dark:text-[#f2d022]" /> {title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[var(--l-muted)]">{text}</p>
              </div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
