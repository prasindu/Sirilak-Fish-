import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, ClipboardList, PhoneCall, Bike, BarChart3, Users, Palette, LogOut, Store, RotateCcw, Truck, Package, MapPinned } from 'lucide-react'
import { useStore } from '../../lib/store.jsx'
import { ROLES } from '../../data/catalog.js'
import { go } from '../../app/router.js'
import { cls } from '../../lib/format.js'
import { useWhiteLogo, ThemePicker } from '../shop/layout/Layout.jsx'
import Logo from '../../components/brand/Logo.jsx'
import { Badge } from '../../components/ui/UI.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Orders from './pages/Orders.jsx'
import PhoneOrder from './pages/PhoneOrder.jsx'
import Riders from './pages/Riders.jsx'
import Reports from './pages/Reports.jsx'
import UsersPage from './pages/Users.jsx'
import Themes from './pages/Themes.jsx'
import Deliveries from './pages/Deliveries.jsx'
import Products from './pages/Products.jsx'
import Delivery from './pages/Delivery.jsx'

const NAV = {
  dashboard: ['Dashboard', LayoutDashboard, Dashboard],
  orders: ['Orders', ClipboardList, Orders],
  products: ['Products and prices', Package, Products],
  delivery: ['Delivery setup', MapPinned, Delivery],
  phone: ['Phone order', PhoneCall, PhoneOrder],
  riders: ['Riders', Bike, Riders],
  reports: ['Reports', BarChart3, Reports],
  users: ['Staff and riders', Users, UsersPage],
  themes: ['Themes', Palette, Themes],
  deliveries: ['My deliveries', Truck, Deliveries],
}

export default function AdminApp({ page }) {
  const { staff, setStaff, resetDemo, orders } = useStore()
  const white = useWhiteLogo()
  if (!staff || staff.role === 'Rider') return <GoLogin to={staff ? 'rider' : 'login~admin'} />
  const allowed = ROLES[staff.role] || []
  const key = page && allowed.includes(page) ? page : allowed[0]
  const [, , Page] = NAV[key]
  const pending = orders.filter(o => o.status === 'Pending').length

  const logout = () => setStaff(null)

  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 z-30 border-b border-line bg-raised lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between gap-2 px-4 lg:h-20">
          <a href="#admin" className="flex items-center gap-2"><Logo white={white} markClass="h-8" seaClass="h-3.5" className="gap-2" /><Badge tone="royal">Staff</Badge></a>
          <div className="flex items-center lg:hidden"><ThemePicker /></div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-0">
          {allowed.map(k => {
            const [label, Icon] = NAV[k]
            const on = k === key
            return (
              <a key={k} href={`#admin-${k}`} className={cls('relative flex h-11 shrink-0 items-center gap-3 rounded-xl px-3 font-semibold transition-colors', on ? 'text-on-royal' : 'text-muted hover:bg-surface hover:text-ink')}>
                {on && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-xl bg-royal" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                <Icon size={18} className="relative" />
                <span className="relative">{label}</span>
                {k === 'orders' && pending > 0 && <span className={cls('relative ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold', on ? 'bg-sun text-on-sun' : 'bg-sun text-on-sun')}>{pending}</span>}
              </a>
            )
          })}
        </nav>
        <div className="hidden px-3 pt-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block lg:pb-4">
          <div className="rounded-2xl bg-surface p-3">
            <p className="font-semibold leading-tight">{staff.name}</p>
            <p className="text-sm text-muted">{staff.role}</p>
            <div className="mt-2 flex items-center gap-1">
              <ThemePicker align="left" />
              <button onClick={() => go('')} className="grid size-11 place-items-center rounded-full hover:bg-raised" aria-label="Open the shop" title="Open the shop"><Store size={18} /></button>
              {staff.role === 'Admin' && <button onClick={resetDemo} className="grid size-11 place-items-center rounded-full hover:bg-raised" aria-label="Reset demo data" title="Reset demo data"><RotateCcw size={18} /></button>}
              <button onClick={logout} className="ml-auto grid size-11 place-items-center rounded-full hover:bg-raised" aria-label="Sign out" title="Sign out"><LogOut size={18} /></button>
            </div>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-4 pb-16 pt-6 lg:px-8 lg:pt-8">
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <p className="text-sm text-muted">{staff.name} · {staff.role}</p>
          <button onClick={logout} className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-raised"><LogOut size={16} /> Sign out</button>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>
            <Page />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

// Staff sign in on the shared sign-in page; riders have their own app.
function GoLogin({ to }) {
  useEffect(() => { go(to) }, [to])
  return null
}
