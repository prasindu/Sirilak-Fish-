import { motion } from 'framer-motion'
import { useState } from 'react'
import Logo from './Logo.jsx'

const ease = [0.22, 1, 0.36, 1]
const split = { duration: .8, ease: [0.76, 0, 0.24, 1] }

// A tuna-like fish facing right, in the brand yellow. Each part is its own path so it can be
// drawn like a pen line first, then filled.
const FISH = {
  body: 'M40 50 C60 24 118 16 168 36 C178 40 186 45 194 50 C186 55 178 60 168 64 C118 84 60 76 40 50 Z',
  tail: 'M46 50 L8 18 C17 32 22 43 24 50 C22 57 17 68 8 82 Z',
  dorsal: 'M90 28 C100 8 126 2 146 25 Z',
  pelvic: 'M104 72 C110 86 124 90 134 79 Z',
  pectoral: 'M152 54 C142 60 134 68 128 76 C142 72 152 65 158 58 Z',
}

// Loading screen in the hero's navy: a fish is drawn line by line, a yellow line fills like a
// progress bar, and then the screen splits open (top half up, bottom half down) to show the site.
// One part of the fish: its outline is drawn first, then the colour fills in.
function Part({ d, fill, delay }) {
  return (
    <motion.path d={d} stroke="#f2d022" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
      initial={{ pathLength: 0, fillOpacity: 0 }} animate={{ pathLength: 1, fillOpacity: 1 }} fill={fill}
      transition={{ pathLength: { duration: .8, ease, delay }, fillOpacity: { duration: .45, delay: delay + .55 } }} />
  )
}

// closing: the two halves slide in from the top and bottom first (used when leaving the welcome page).
export default function Loader({ closing = false }) {
  const [ready, setReady] = useState(!closing)
  return (
    <motion.div className="fixed inset-0 z-[100]" exit={{ opacity: 1 }} transition={split} role="status" aria-label="Loading">
      {/* the two halves that slide apart */}
      <motion.div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 bg-[#0a1233]" initial={closing ? { y: '-100%' } : false} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={split} onAnimationComplete={() => setReady(true)} />
      <motion.div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0a1233]" initial={closing ? { y: '100%' } : false} animate={{ y: 0 }} exit={{ y: '100%' }} transition={split} />
      {/* a soft royal glow behind the fish */}
      <motion.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .4 }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_35%_at_50%_45%,rgba(52,74,146,.55),transparent_70%)]" />

      {ready && <motion.div exit={{ opacity: 0, scale: .96 }} transition={{ duration: .25 }} className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center">
          <motion.svg viewBox="0 0 210 100" className="w-56 overflow-visible sm:w-64" aria-hidden="true"
            animate={{ y: [0, -4, 0, 3, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
            <defs>
              <linearGradient id="ld-body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c9a90f" />
                <stop offset=".42" stopColor="#f2d022" />
                <stop offset="1" stopColor="#fff4b8" />
              </linearGradient>
              <linearGradient id="ld-fin" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f2d022" />
                <stop offset="1" stopColor="#d8b417" />
              </linearGradient>
              <radialGradient id="ld-glow"><stop offset="0" stopColor="#f2d022" stopOpacity=".35" /><stop offset="1" stopColor="#f2d022" stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx="105" cy="52" rx="110" ry="46" fill="url(#ld-glow)" />
            {/* tail wags from where it meets the body */}
            <motion.g style={{ originX: 1, originY: .5 }} animate={{ rotate: [0, 9, 0, -9, 0] }} transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut', delay: .9 }}>
              <Part d={FISH.tail} fill="url(#ld-fin)" delay={.15} />
            </motion.g>
            <Part d={FISH.dorsal} fill="url(#ld-fin)" delay={.3} />
            <Part d={FISH.pelvic} fill="url(#ld-fin)" delay={.35} />
            <Part d={FISH.body} fill="url(#ld-body)" delay={0} />
            {/* side stripe, gill line and the pectoral fin on top of the body */}
            <motion.path d="M62 47 C96 38 132 36 168 42" fill="none" stroke="#fff8d6" strokeOpacity=".8" strokeWidth="2" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .85, duration: .6, ease }} />
            <motion.path d="M70 56 C100 60 130 60 160 55" fill="none" stroke="#c9a90f" strokeOpacity=".55" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1 5"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .95, duration: .6, ease }} />
            <motion.path d="M162 34 C153 44 153 56 162 66" fill="none" stroke="#0a1233" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .7, duration: .4, ease }} />
            <Part d={FISH.pectoral} fill="#e2c11a" delay={.5} />
            {/* eye with a highlight */}
            <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: 'spring', stiffness: 500, damping: 18 }}>
              <circle cx="176" cy="45" r="6" fill="#fff8d6" />
              <circle cx="177" cy="45" r="4" fill="#0a1233" />
              <circle cx="178.5" cy="43.5" r="1.3" fill="#fff" />
            </motion.g>
            {/* bubbles leave the mouth */}
            {[0, 1, 2].map(i => (
              <motion.circle key={i} cx={200 + i * 5} r={2 + i} fill="none" stroke="#f2d022" strokeOpacity=".75" strokeWidth="1.5"
                initial={{ cy: 46, opacity: 0 }} animate={{ cy: [46, 10 - i * 5], opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, delay: .4 + i * .28, repeat: Infinity, ease: 'easeOut' }} />
            ))}
          </motion.svg>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3, duration: .6, ease }} className="mt-8">
            <Logo white markClass="h-10" seaClass="h-[18px]" />
          </motion.div>

          {/* progress line */}
          <div className="mt-8 h-[3px] w-48 overflow-hidden rounded-full bg-white/15">
            <motion.div className="h-full origin-left rounded-full bg-[#f2d022]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.35, ease: [0.65, 0, 0.35, 1] }} />
          </div>
          <p className="mt-4 text-sm text-[#9aa7cf]">Getting today’s catch ready</p>
        </div>
      </motion.div>}
    </motion.div>
  )
}
