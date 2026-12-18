import { CardLogos } from '../../../components/brand/PayLogos.jsx'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Truck, Sun, Moon, Phone, Minus, Plus, Trash2, ShieldCheck, ThumbsUp, ThumbsDown, X, ArrowRight } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { switchTheme } from '../../../lib/theme.js'
import { go } from '../../../app/router.js'
import { lkr, kg, cls } from '../../../lib/format.js'
import { FREE_DELIVERY_OVER } from '../../../data/catalog.js'
import FishArt from '../../../components/brand/FishArt.jsx'
import ProductImage from '../../../components/product/ProductImage.jsx'
import { Button } from '../../../components/ui/UI.jsx'
import Logo from '../../../components/brand/Logo.jsx'

export function useWhiteLogo() {
  const { resolvedSkin } = useStore()
  return resolvedSkin === 'dark'
}

// One button: light or dark. The choice is saved on this device.
export function ThemePicker() {
  const { resolvedSkin, setSkinPref } = useStore()
  const dark = resolvedSkin === 'dark'
  return (
    <button onClick={e => switchTheme(e, dark ? 'light' : 'dark', setSkinPref)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
      className="relative grid size-11 place-items-center overflow-hidden rounded-full text-ink hover:bg-surface">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? 'sun' : 'moon'} initial={{ y: 14, opacity: 0, rotate: -40 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -14, opacity: 0, rotate: 40 }} transition={{ duration: .2 }}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

export function CartDrawer() {
  const { cartOpen, setCartOpen, cartLines, subtotal, deliveryFee, area, setCartWeight, removeFromCart, productById, promo, promoDiscount, me } = useStore()
  const toFree = FREE_DELIVERY_OVER - subtotal
  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#0a1028]/50 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <motion.aside role="dialog" aria-label="Your cart" className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-bg shadow-2xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-2xl font-bold">Your cart</h2>
              <button onClick={() => setCartOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-surface" aria-label="Close cart"><X size={20} /></button>
            </div>
            {cartLines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <FishArt kind="tuna" hue={['#344a92', '#c9d3f3']} className="w-40 opacity-80" />
                <p className="text-lg font-semibold">Your cart is empty</p>
                <p className="text-muted">Today’s catch is waiting. Pick a fish and choose how you want it cut.</p>
                <Button onClick={() => { setCartOpen(false); go('shop') }}>Browse the catch</Button>
              </div>
            ) : (
              <>
                <div className="px-5 pt-4">
                  <div className="rounded-2xl bg-surface p-3 text-sm">
                    {toFree > 0 ? <p><span className="font-semibold">{lkr(toFree)}</span> more for free delivery</p> : <p className="font-semibold text-ok">You get free delivery</p>}
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                      <motion.div className="h-full rounded-full bg-royal" initial={false} animate={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_OVER) * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
                    </div>
                  </div>
                </div>
                <ul className="flex-1 space-y-3 overflow-auto px-5 py-4">
                  <AnimatePresence initial={false}>
                    {cartLines.map(l => {
                      const p = productById[l.productId]
                      return (
                        <motion.li key={l.productId + l.cut} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40, height: 0, marginTop: 0 }}
                          className="flex gap-3 rounded-2xl border border-line bg-raised p-3">
                          <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-ice"><ProductImage p={p} artClass="w-16" /></div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-bold leading-tight">{l.name}</p>
                                <p className="text-sm text-muted">{l.cutLabel}</p>
                              </div>
                              <button onClick={() => removeFromCart(l.productId, l.cut)} className="-m-2 grid size-10 place-items-center rounded-full text-muted hover:bg-surface hover:text-bad" aria-label={`Remove ${l.name}`}><Trash2 size={17} /></button>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <div className="flex items-center rounded-full border border-line">
                                <button className="grid size-9 place-items-center rounded-full hover:bg-surface" onClick={() => setCartWeight(l.productId, l.cut, +(l.weight - 0.5).toFixed(1))} aria-label="Less"><Minus size={15} /></button>
                                <span className="tnum w-16 text-center text-sm font-semibold">{kg(l.weight)}</span>
                                <button className="grid size-9 place-items-center rounded-full hover:bg-surface" onClick={() => setCartWeight(l.productId, l.cut, +(l.weight + 0.5).toFixed(1))} aria-label="More"><Plus size={15} /></button>
                              </div>
                              <p className="tnum font-bold">{lkr(l.lineTotal)}</p>
                            </div>
                            <p className="mt-1 text-xs text-muted">You receive about {kg(l.netWeight)} after cleaning</p>
                          </div>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
                <div className="space-y-2 border-t border-line p-5">
                  <Row label="Subtotal" value={lkr(subtotal)} />
                  <Row label={area ? `Delivery to ${area.name}` : 'Delivery'} value={area ? (deliveryFee ? lkr(deliveryFee) : 'Free') : 'Pick area at checkout'} />
                  {promoDiscount > 0 && <Row label={`Promo ${promo.code}`} value={`− ${lkr(promoDiscount)}`} />}
                  <Row label="Total" value={lkr(subtotal + deliveryFee - promoDiscount)} big />
                  <Button size="lg" className="mt-2 w-full" onClick={() => { setCartOpen(false); go(me ? 'checkout' : 'login~checkout') }}>Checkout <ArrowRight size={18} /></Button>
                  <p className="flex items-center justify-center gap-1.5 pt-1 text-xs text-muted"><ShieldCheck size={14} /> Pay on delivery, or online by card <CardLogos className="h-5" gap="gap-1" /></p>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const Row = ({ label, value, big }) => (
  <div className={cls('flex items-center justify-between', big ? 'pt-1 text-lg font-bold' : 'text-muted')}>
    <span>{label}</span><span className={cls('tnum', big ? 'text-ink' : 'font-semibold text-ink')}>{value}</span>
  </div>
)

export function Footer() {
  const { themeVotes, setThemeVotes, toast } = useStore()
  const [voted, setVoted] = useState(false)
  const white = useWhiteLogo()
  const vote = up => { setThemeVotes(v => ({ ...v, [up ? 'up' : 'down']: v[up ? 'up' : 'down'] + 1 })); setVoted(true); toast('Thanks, your feedback helps us improve the look') }
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo stacked white={white} markClass="h-20" seaClass="h-6" />
          <p className="mt-4 max-w-xs text-muted">Fresh fish from Sri Lankan harbours, cleaned and cut to order, delivered chilled to your door.</p>
        </div>
        <div>
          <h3 className="mb-3 font-sans text-sm font-bold text-muted">Shop</h3>
          <ul className="space-y-2">
            {[['shop', 'All seafood'], ['track', 'Track an order'], ['about', 'How we source'], ['company', 'About Sirilak']].map(([r, l]) => <li key={l}><a href={`#${r}`} className="hover:text-royal">{l}</a></li>)}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-sans text-sm font-bold text-muted">Contact</h3>
          <ul className="space-y-2">
            <li className="flex items-center gap-2"><Phone size={16} className="text-royal" /> 011 234 5678</li>
            <li className="flex items-center gap-2"><Truck size={16} className="text-royal" /> Daily 6 AM to 8 PM</li>
            <li>hello@sirilak.lk</li>
            <li className="text-xs text-muted">Contact details are placeholders</li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-sans text-sm font-bold text-muted">Your data</h3>
          <ul className="space-y-2">
            <li><a href="#privacy" className="hover:text-royal">Privacy policy</a></li>
            <li><a href="#privacy" className="hover:text-royal">Data rights under the PDPA</a></li>
          </ul>
          <div className="mt-6 rounded-2xl border border-line bg-raised p-4">
            <p className="text-sm font-semibold">Do you like how the site looks?</p>
            {voted ? <p className="mt-2 text-sm text-ok">Thanks for telling us</p> : (
              <div className="mt-2 flex gap-2">
                <button onClick={() => vote(true)} className="grid size-11 place-items-center rounded-full border border-line hover:border-royal hover:text-royal" aria-label="Yes"><ThumbsUp size={18} /></button>
                <button onClick={() => vote(false)} className="grid size-11 place-items-center rounded-full border border-line hover:border-royal hover:text-royal" aria-label="No"><ThumbsDown size={18} /></button>
              </div>
            )}
            <p className="mt-2 text-xs text-muted">{themeVotes.up + themeVotes.down} ratings so far</p>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted">
          <p>© 2026 Sirilak Seafood (Pvt) Ltd. Demo store with sample data.</p>
          <p className="flex items-center gap-2">We accept <CardLogos className="h-7" /> and cash on delivery</p>
        </div>
      </div>
    </footer>
  )
}

export function ConsentBanner() {
  const { consent, setConsent } = useStore()
  return (
    <AnimatePresence>
      {!consent && (
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ delay: .8, type: 'spring', stiffness: 260, damping: 28 }}
          className="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-2xl rounded-3xl md:bottom-3 border border-line bg-raised p-5 shadow-2xl sm:flex sm:items-center sm:gap-5">
          <ShieldCheck className="mb-2 shrink-0 text-royal sm:mb-0" size={28} />
          <p className="flex-1 text-sm">We use essential cookies to run the shop and keep your cart. With your OK, we also measure visits to improve the site. <a href="#privacy" className="font-semibold text-royal underline underline-offset-2">Privacy policy</a></p>
          <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
            <Button variant="outline" size="sm" onClick={() => setConsent({ analytics: false, at: new Date().toISOString() })}>Essential only</Button>
            <Button size="sm" onClick={() => setConsent({ analytics: true, at: new Date().toISOString() })}>Accept all</Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
