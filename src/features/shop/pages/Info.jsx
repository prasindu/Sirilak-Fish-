import { motion } from 'framer-motion'
import { ArrowRight, ShieldCheck, Anchor, Scale, Snowflake, ShoppingCart, Store } from 'lucide-react'
import { useWhiteLogo } from '../layout/Layout.jsx'
import Logo from '../../../components/brand/Logo.jsx'
import { Button } from '../../../components/ui/UI.jsx'
import { go } from '../../../app/router.js'
import FishArt from '../../../components/brand/FishArt.jsx'

const up = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: .5 } }

export function Privacy() {
  const items = [
    ['What we collect', 'Your name, mobile number, optional email, delivery address and, if you share it, your map location. We also keep the orders you place.'],
    ['Why we collect it', 'Only to take, deliver and support your orders, and to send you order updates by SMS and email. Location is used only for delivery.'],
    ['Who sees it', 'Only Sirilak staff who need it for their job, and the rider delivering your order. Staff accounts have role-based access and every change is logged.'],
    ['How we protect it', 'All traffic uses HTTPS. Passwords are stored hashed. Data is backed up regularly and inputs are checked against attacks.'],
    ['How long we keep it', 'Order records are kept as required for tax and accounting. You can ask us to delete your profile and marketing data at any time.'],
    ['Your rights', 'Under Sri Lanka’s Personal Data Protection Act No. 9 of 2022 you can ask to see, correct or delete your data, and withdraw consent. Call 011 234 5678 or email privacy@sirilak.lk.'],
  ]
  return (
    <div className="mx-auto max-w-3xl px-4 pt-14">
      <motion.h1 {...up} className="text-5xl font-extrabold">Privacy policy</motion.h1>
      <p className="mt-3 text-lg text-muted">Plain-language summary of how Sirilak handles your data. Draft for review before launch.</p>
      <div className="mt-10 space-y-4">
        {items.map(([t, s], i) => (
          <motion.section key={t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} className="flex gap-4 rounded-3xl border border-line bg-raised p-6">
            <ShieldCheck className="mt-1 shrink-0 text-royal" />
            <div><h2 className="font-sans text-lg font-bold">{t}</h2><p className="mt-1 text-muted">{s}</p></div>
          </motion.section>
        ))}
      </div>
    </div>
  )
}

export function About() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-14">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <motion.div {...up}>
          <h1 className="text-5xl font-extrabold leading-[1.05]">We buy at the harbour, so you know where your fish came from</h1>
          <p className="mt-5 text-lg text-muted">Every product shows whether it is fresh or frozen and what you get after cleaning. Our cutters clean each order by hand after you place it.</p>
          <Button className="mt-8" size="lg" onClick={() => go('')}>See today’s catch <ArrowRight size={18} /></Button>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .6 }} className="grid aspect-[4/3] place-items-center rounded-[2rem] bg-ice">
          <FishArt kind="long" hue={['#344a92', '#c9d3f3']} className="w-3/4" />
        </motion.div>
      </div>
      <div className="mt-16 grid gap-5 md:grid-cols-3">
        {[[Anchor, 'Bought fresh daily', 'We buy at harbours around the island every morning, so the catch is always the day’s best.'], [Scale, 'Honest weights', 'Price is per kg before cleaning. We show the weight you receive after your chosen cut.'], [Snowflake, 'Cold all the way', 'Fresh fish stays on ice at 0 to 2 °C. Frozen packs are blast-frozen on landing day.']].map(([I, t, s], i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }} className="rounded-3xl border border-line bg-raised p-6">
            <span className="grid size-12 place-items-center rounded-2xl bg-sun text-on-sun"><I /></span>
            <h2 className="mt-4 font-sans text-xl font-bold">{t}</h2>
            <p className="mt-1 text-muted">{s}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// The company site entry point. Requirement 1 asks for two ways in: the company site and the shop.
export function Company() {
  const white = useWhiteLogo()
  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-14">
      <motion.div {...up} className="flex flex-col items-center text-center">
        <Logo stacked white={white} markClass="h-28 sm:h-36" seaClass="h-8 sm:h-10" />
        <p className="mt-6 max-w-2xl text-lg text-muted">Sirilak Sea Food is the fresh fish arm of Sirilak Store. Where would you like to go?</p>
      </motion.div>
      <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
        {[
          [Store, 'Sirilak company site', 'About us, our stores, careers and contact details.', null, 'Coming with the company website'],
          [ShoppingCart, 'Sirilak Sea Food online', 'Order fresh fish and seafood for delivery today.', '', 'Shop now'],
        ].map(([I, t, s, href, cta], i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 + i * .1 }} whileHover={{ y: -4 }}
            className={i ? 'rounded-[2rem] bg-royal p-8 text-on-royal' : 'rounded-[2rem] border border-line bg-raised p-8'}>
            <span className={i ? 'grid size-14 place-items-center rounded-2xl bg-sun text-on-sun' : 'grid size-14 place-items-center rounded-2xl bg-ice text-royal'}><I /></span>
            <h2 className="mt-5 text-3xl font-extrabold">{t}</h2>
            <p className="mt-2 opacity-85">{s}</p>
            {href === null ? <p className="mt-6 text-sm font-semibold opacity-70">{cta}</p> : <Button variant="sun" className="mt-6" onClick={() => go(href)}>{cta} <ArrowRight size={18} /></Button>}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
