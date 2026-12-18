import { lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingBag, ArrowRight, Phone, Globe, UserRound, MapPin } from 'lucide-react'
import Logo from '../../components/brand/Logo.jsx'
import { PHOTOS } from '../../components/product/ProductImage.jsx'
import { useStore } from '../../lib/store.jsx'
import { SITE } from '../../data/site.js'

const SeaParticles = lazy(() => import('../../components/three/SeaParticles.jsx'))
const SeaWave = lazy(() => import('../../components/three/SeaWave.jsx'))
const ease = [0.22, 1, 0.36, 1]

// The front door: one headline, two doors side by side. The sea of dots rolls underneath them.
export default function Gateway({ onShop, onWebsite }) {
  const { me } = useStore()
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const tel = `tel:${SITE.phone.replace(/\s/g, '')}`
  useEffect(() => {
    const root = document.documentElement, prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = prev }
  }, [])
  const rise = d => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: .8, ease } })

  return (
    <motion.div className="land fixed inset-0 z-[60] overflow-y-auto overflow-x-hidden bg-[radial-gradient(90%_70%_at_50%_0%,#22357f_0%,#0d1840_55%,#091030_100%)] text-white"
      exit={{ opacity: 0 }} transition={{ duration: .45, ease }}>
      {!calm && <Suspense fallback={null}><SeaParticles count={70} className="pointer-events-none" /></Suspense>}
      {!calm && <Suspense fallback={null}><SeaWave color="#f2d022" opacity={.55} className="pointer-events-none top-auto h-[42%] [mask-image:linear-gradient(180deg,transparent,#000_45%)]" /></Suspense>}

      <div className="relative mx-auto flex min-h-full max-w-[1280px] flex-col px-5 sm:px-10">
        {/* top bar */}
        <motion.header {...rise(.1)} className="flex items-center justify-between gap-3 py-6">
          <Logo white markClass="h-9 sm:h-10" seaClass="h-4 sm:h-[18px]" />
          <div className="flex items-center gap-2">
            <a href={tel} className="hidden h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white sm:inline-flex"><Phone size={16} /> {SITE.phone}</a>
            <a href={me ? '#account' : '#login'} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 ring-white/30 transition hover:bg-white hover:text-[#0d1840]">
              <UserRound size={16} /> {me ? me.name.split(' ')[0] : 'Sign in'}
            </a>
          </div>
        </motion.header>

        {/* headline */}
        <div className="pt-4 text-center sm:pt-8">
          <motion.h1 {...rise(.2)} className="mx-auto max-w-[16ch] font-display text-[clamp(2.5rem,5.2vw,4.8rem)] font-extrabold leading-[.98]">
            From the harbour to your kitchen
          </motion.h1>
          <motion.p {...rise(.32)} className="mx-auto mt-5 max-w-[46ch] text-lg text-white/70 sm:text-xl">
            Sirilak Sea Food, Battaramulla. Order today’s fish online, or get to know us first.
          </motion.p>
        </div>

        {/* the two doors */}
        <div className="relative z-10 mx-auto mt-10 grid w-full max-w-[1080px] gap-5 pb-8 sm:mt-12 md:grid-cols-2 md:gap-6">
          <Door delay={.45} onClick={onShop} sun art={<FishFan />}
            kicker="Online shop" title="Shop fresh fish" text="Pick today’s catch, choose the cut and a delivery time."
            cta={<><ShoppingBag size={19} /> Shop now</>} />
          <Door delay={.55} onClick={onWebsite} art={<SiteSketch />}
            kicker="Company website" title="Get to know Sirilak" text="Our story, how orders work, delivery areas and contact."
            cta={<><Globe size={19} /> Visit website</>} />
        </div>

        <motion.p {...rise(.8)} className="mt-auto flex items-center justify-center gap-2 pb-6 text-center text-sm text-white/55">
          <MapPin size={15} className="shrink-0" /> {SITE.address}
        </motion.p>
      </div>
    </motion.div>
  )
}

function Door({ delay, onClick, sun, art, kicker, title, text, cta }) {
  return (
    <motion.button onClick={onClick} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: .9, ease }}
      whileHover="hover" whileTap={{ scale: .985 }}
      className={'group relative flex flex-col overflow-hidden rounded-[2rem] p-7 text-left outline-none focus-visible:ring-4 focus-visible:ring-white/60 sm:px-9 sm:py-8 ' +
        (sun ? 'bg-[#f2d022] text-[#0d1840] shadow-[0_40px_80px_-40px_rgba(242,208,34,.55)]' : 'bg-white/[.07] text-white ring-1 ring-white/15 backdrop-blur-md')}>
      <motion.div variants={{ hover: { y: -6 } }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="relative h-36 sm:h-40" aria-hidden="true">{art}</motion.div>
      <p className={'mt-5 text-sm font-semibold ' + (sun ? 'text-[#344a92]' : 'text-[#f2d022]')}>{kicker}</p>
      <h2 className="mt-1.5 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-extrabold leading-[1.05]">{title}</h2>
      <p className={'mt-2 text-[17px] ' + (sun ? 'text-[#0d1840]/70' : 'text-white/65')}>{text}</p>
      <span className={'mt-6 inline-flex w-fit items-center gap-2.5 rounded-full px-7 py-3.5 text-[17px] font-bold ' + (sun ? 'bg-[#0d1840] text-white' : 'bg-white text-[#0d1840]')}>
        {cta} <motion.span variants={{ hover: { x: 5 } }}><ArrowRight size={18} /></motion.span>
      </span>
    </motion.button>
  )
}

// three of today's fish, fanned like cards; they spread a little on hover
function FishFan() {
  const ids = ['balaya', 'thalapath', 'kiri-isso'].filter(id => PHOTOS[id])
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      {ids.map((id, i) => (
        <motion.img key={id} src={PHOTOS[id]} alt="" className="absolute aspect-[4/5] h-[92%] w-auto rounded-2xl object-cover shadow-[0_20px_40px_-18px_rgba(13,24,64,.6)] ring-4 ring-white"
          style={{ zIndex: i === 1 ? 2 : 1 }}
          initial={{ rotate: [-10, 0, 10][i], x: [-70, 0, 70][i] }}
          variants={{ hover: { rotate: [-14, 0, 14][i], x: [-96, 0, 96][i], y: i === 1 ? -6 : 4 } }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }} />
      ))}
    </div>
  )
}

// a small drawing of the website: browser bar, hero and sections
function SiteSketch() {
  return (
    <div className="absolute inset-y-0 left-1/2 w-full max-w-[290px] -translate-x-1/2 overflow-hidden rounded-2xl bg-[#eef3fc] shadow-[0_20px_40px_-18px_rgba(0,0,0,.6)]">
      <div className="flex items-center gap-1.5 bg-white px-3 py-2">
        {['#f87171', '#fbbf24', '#34d399'].map(c => <span key={c} className="size-2 rounded-full" style={{ background: c }} />)}
        <span className="ml-2 h-2.5 flex-1 rounded-full bg-[#e4ecfb]" />
      </div>
      <div className="m-2.5 rounded-xl bg-[#0d1840] p-3">
        <span className="block h-2.5 w-3/4 rounded-full bg-white/90" />
        <span className="mt-1.5 block h-2.5 w-1/2 rounded-full bg-white/90" />
        <span className="mt-3 block h-4 w-16 rounded-full bg-[#f2d022]" />
      </div>
      <div className="mx-2.5 grid grid-cols-3 gap-2">
        {[0, 1, 2].map(i => <span key={i} className="h-10 rounded-lg bg-white" />)}
      </div>
      <div className="m-2.5 space-y-1.5">
        <span className="block h-2 w-full rounded-full bg-[#dfe7f7]" />
        <span className="block h-2 w-4/5 rounded-full bg-[#dfe7f7]" />
      </div>
    </div>
  )
}
