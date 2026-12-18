import { motion, useInView } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ShoppingBag, BadgeCheck, UserCheck, Bike, PackageCheck } from 'lucide-react'
import { cls } from '../../../lib/format.js'

const SeaWave = lazy(() => import('../../../components/three/SeaWave.jsx'))

// The order status flow from the requirements, with who acts at each step and a sample time stamp.
const STAGES = [
  [ShoppingBag, 'Pending', 'Order placed', 'On the website or over the phone.', '9:02 AM'],
  [BadgeCheck, 'Confirmed', 'Confirmed', 'Staff check the fish. Email and SMS go to the customer.', '9:06 AM'],
  [UserCheck, 'Assigned', 'Rider assigned', 'Picked by who is free and how busy they are.', '9:15 AM'],
  [Bike, 'Out for Delivery', 'On the way', 'Up to 3 orders in one trip, packed on ice.', '9:40 AM'],
  [PackageCheck, 'Delivered', 'Delivered', 'Every step is time-stamped, so delays can be traced.', '10:12 AM'],
]

// "From order to doorstep": a stepper that fills one stage at a time while it is on screen.
export default function Journey({ dark, calm }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-120px' })
  const [step, setStep] = useState(calm ? STAGES.length - 1 : 0)
  useEffect(() => {
    if (!inView || calm) return
    const t = setTimeout(() => setStep(s => (s + 1) % (STAGES.length + 1)), step === STAGES.length ? 1400 : 1500)
    return () => clearTimeout(t)
  }, [inView, step, calm])
  const done = Math.min(step, STAGES.length - 1)

  return (
    <section id="land-journey" ref={ref} className="relative mt-28 overflow-hidden pb-40 sm:pb-48">
      {!calm && <Suspense fallback={null}><SeaWave color={dark ? '#f2d022' : '#344a92'} opacity={dark ? .55 : .5} className="top-auto h-[55%] [mask-image:linear-gradient(180deg,transparent,#000_40%)]" /></Suspense>}
      <div className="relative mx-auto max-w-[1440px] px-5 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] text-[var(--l-head)]">From order to doorstep</h2>
          <p className="mt-3 text-lg text-[var(--l-muted)]">Every order, online or by phone, follows the same five steps. The customer and the shop can see where it is at any time.</p>
        </div>

        <ol className="relative mt-14 grid gap-4 md:grid-cols-5 md:gap-3">
          {/* the progress rail behind the icons (desktop) */}
          <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-7 hidden h-1 rounded-full bg-[var(--l-line)] md:block" />
          <motion.span aria-hidden="true" className="absolute left-[10%] top-7 hidden h-1 origin-left rounded-full bg-[#f2d022] md:block"
            animate={{ width: `${(done / (STAGES.length - 1)) * 80}%` }} transition={{ duration: .6, ease: [0.22, 1, 0.36, 1] }} />
          {STAGES.map(([Icon, , title, text, at], i) => {
            const reached = i <= done, current = i === done && step < STAGES.length
            return (
              <li key={title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
                <motion.span animate={{ scale: current ? 1.08 : 1 }}
                  className={cls('relative grid size-14 shrink-0 place-items-center rounded-2xl ring-8 ring-[var(--l-bg)] transition-colors duration-500',
                    reached ? 'bg-[#0d1840] text-[#f2d022]' : 'bg-[var(--l-card)] text-[var(--l-muted)] ring-offset-0')}>
                  <Icon size={22} />
                  {current && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-2xl bg-[#f2d022]/30 motion-reduce:hidden" />}
                </motion.span>
                <span className="md:mt-2">
                  <span className="block text-lg font-bold text-[var(--l-head)]">{title}</span>
                  <span className={cls('tnum block text-xs font-bold transition-colors', reached ? 'text-[#344a92] dark:text-[#f2d022]' : 'text-[var(--l-faint)]')}>{reached ? at : 'Waiting'}</span>
                  <span className="mt-1 block text-[15px] leading-snug text-[var(--l-muted)]">{text}</span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
