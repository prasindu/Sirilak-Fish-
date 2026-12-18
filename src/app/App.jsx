import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import Loader from '../components/brand/Loader.jsx'
import Landing from '../features/landing/Landing.jsx'
import Gateway from '../features/gateway/Gateway.jsx'
import { Login, Signup } from '../features/auth/AuthPages.jsx'
import Account from '../features/auth/Account.jsx'
import { go } from './router.js'
import { CartFlyer } from '../features/shop/components/Shop.jsx'
import { StoreProvider } from '../lib/store.jsx'
import { useRoute } from './router.js'
import { Footer, CartDrawer, ConsentBanner } from '../features/shop/layout/Layout.jsx'
import { Header, TabBar } from '../features/shop/layout/Header.jsx'
import { Toasts } from '../components/ui/UI.jsx'
import Home from '../features/shop/pages/Home.jsx'
import Product from '../features/shop/pages/Product.jsx'
import ShopAll from '../features/shop/pages/ShopAll.jsx'
import Checkout from '../features/shop/pages/Checkout.jsx'
import { OrderPage, TrackPage } from '../features/shop/pages/Order.jsx'
import { Privacy, About } from '../features/shop/pages/Info.jsx'
const AdminApp = lazy(() => import('../features/admin/AdminApp.jsx'))
const RiderApp = lazy(() => import('../features/rider/RiderApp.jsx'))

function Shop({ route }) {
  let page
  if (route.startsWith('p-')) page = <Product id={route.slice(2)} />
  else if (route === 'shop' || route.startsWith('shop-')) page = <ShopAll cat={route.slice(5) || 'all'} />
  else if (route.startsWith('search-')) page = <ShopAll cat="all" q={decodeURIComponent(route.slice(7))} />
  else if (route === 'checkout') page = <Checkout />
  else if (route === 'track') page = <TrackPage />
  else if (route.startsWith('order-')) page = <OrderPage no={route.slice(6)} />
  else if (route === 'privacy') page = <Privacy />
  else if (route === 'about') page = <About />
  else if (route === 'account') page = <Account />
  else page = <Home />
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-royal focus:px-4 focus:py-2 focus:text-on-royal">Skip to products</a>
      <Header route={route} />
      <main id="main" className="flex-1 pb-20 md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div key={route.startsWith('shop') || route.startsWith('search-') ? 'shop' : route || 'home'} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .28, ease: [0.22, 1, 0.36, 1] }}>
            {page}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <TabBar route={route} />
      <CartDrawer />
      <ConsentBanner />
    </div>
  )
}

function Routes() {
  const route = useRoute()
  // The loader plays only when leaving the front door: to the shop or to the website. Other page changes just fade.
  const [booting, setBooting] = useState(false)
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [route])
  const admin = route === 'admin' || route.startsWith('admin-')
  const rider = route === 'rider' || route.startsWith('rider-')
  const auth = route.startsWith('login') || route.startsWith('signup')
  // The front door (Gateway) opens at the home address: "Shop now" goes to the shop, "Visit website" to the company website.
  // #start reopens it; #website (or #company, at About) shows the company website.
  const [entered, setEntered] = useState(false)
  const gate = (route === '' && !entered) || route === 'start'
  const site = route === 'website' || route === 'company'
  // once someone goes past the front door (shop, sign in, a product link), the home address shows the shop
  useEffect(() => { if (route && !['start', 'website', 'company'].includes(route)) setEntered(true) }, [route])
  // From the front door: the loader closes over the page like two doors, the next page opens behind it, then the loader opens again.
  const [closing, setClosing] = useState(false)
  const leave = to => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setEntered(true); go(to); return }
    setClosing(true); setBooting(true)
    setTimeout(() => { setEntered(true); go(to) }, 750)
    setTimeout(() => { setBooting(false); setClosing(false) }, 2300)
  }
  // From the website to the shop: no loader, the website simply fades away.
  const toShop = to => { setEntered(true); go(to) }
  const area = auth ? 'auth' : admin ? 'admin' : rider ? 'rider' : 'shop'
  const quiet = <div className="min-h-screen bg-surface" />
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={area} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25, ease: 'easeOut' }}>
          {auth ? (route.startsWith('signup') ? <Signup key={route} next={route.split('~')[1]} /> : <Login key={route} next={route.split('~')[1]} />)
            : admin ? <Suspense fallback={quiet}><AdminApp page={route.slice(6)} /></Suspense>
            : rider ? <Suspense fallback={quiet}><RiderApp /></Suspense>
              : <Shop route={route} />}
        </motion.div>
      </AnimatePresence>
      <Toasts />
      <CartFlyer />
      <AnimatePresence>{site && <Landing key="website" start={route === 'company' ? 'about' : null} onShop={to => toShop(typeof to === 'string' ? to : '')} />}</AnimatePresence>
      <AnimatePresence>{gate && <Gateway key="gate" onShop={() => leave('')} onWebsite={() => leave('website')} />}</AnimatePresence>
      <AnimatePresence>{booting && <Loader key={closing ? "leave" : "boot"} closing={closing} />}</AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <Routes />
      </StoreProvider>
    </MotionConfig>
  )
}
