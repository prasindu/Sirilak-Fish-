import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SEED_RIDERS, SEED_USERS, seedOrders, lineItem, areaById, FREE_DELIVERY_OVER, PRODUCTS, DEFAULT_DELIVERY, DEFAULT_LABELS, applyDelivery } from '../data/catalog.js'
import { DEMO_CUSTOMERS, STAFF_ACCOUNTS, digits, phoneOk } from '../data/accounts.js'

const SEED_PROMOS = [
  { code: 'FRESH10', percent: 10, minOrder: 5000, active: true, note: 'New customers' },
  { code: 'ISSO15', percent: 15, minOrder: 8000, active: false, note: 'Prawn week' },
]

// Demo persistence: everything lives in this browser's localStorage.
// In production these become API calls to the backend.
const KEY = 'sirilak.v3.'
function load(name, fallback) {
  try {
    const raw = localStorage.getItem(KEY + name)
    return raw == null ? (typeof fallback === 'function' ? fallback() : fallback) : JSON.parse(raw)
  } catch {
    return typeof fallback === 'function' ? fallback() : fallback
  }
}
function save(name, value) {
  try { localStorage.setItem(KEY + name, JSON.stringify(value)) } catch { /* storage may be blocked */ }
}
function usePersisted(name, fallback) {
  const [v, setV] = useState(() => load(name, fallback))
  useEffect(() => { save(name, v) }, [name, v])
  // Keep tabs in sync, so the admin dashboard sees orders placed in the shop tab.
  useEffect(() => {
    const on = e => { if (e.key === KEY + name && e.newValue) { try { setV(JSON.parse(e.newValue)) } catch { /* ignore */ } } }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [name])
  return [v, setV]
}

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [products, setProducts] = usePersisted('products', PRODUCTS)
  const [promos, setPromos] = usePersisted('promos', SEED_PROMOS)
  const [promo, setPromo] = useState(null) // applied code at checkout
  const [flyer, setFlyer] = useState(null) // add-to-cart flight animation
  const productById = useMemo(() => Object.fromEntries(products.map(p => [p.id, p])), [products])
  const [cart, setCart] = usePersisted('cart', [])
  const [orders, setOrders] = usePersisted('orders', () => seedOrders())
  const [riders, setRiders] = usePersisted('riders', SEED_RIDERS)
  const [users, setUsers] = usePersisted('users', seedUsers)
  // Delivery areas, fees and slots, and the labels shown on product photos. Staff edit these.
  const [deliveryCfg, setDeliveryCfg] = usePersisted('deliverycfg', DEFAULT_DELIVERY)
  const [labels, setLabels] = usePersisted('labels', DEFAULT_LABELS)
  const deliveryLive = useMemo(() => { applyDelivery(deliveryCfg, orders); return Date.now() }, [deliveryCfg, orders])
  const [delivery, setDelivery] = usePersisted('delivery', { area: null, slot: null })
  const [skinPref, setSkinPref] = usePersisted('skin', null) // null = use admin default
  const [themeCfg, setThemeCfg] = usePersisted('themecfg', { default: 'auto', royal: '#344a92', sun: '#f2d022' })
  const [themeVotes, setThemeVotes] = usePersisted('themevotes', { up: 41, down: 6, comments: [] })
  const [consent, setConsent] = usePersisted('consent', null)
  const [customer, setCustomer] = usePersisted('customer', null)
  const [staff, setStaff] = usePersisted('staff', null)
  // Customer accounts and who is signed in to the shop (demo: kept in this browser).
  const [accounts, setAccounts] = usePersisted('accounts', DEMO_CUSTOMERS)
  const [session, setSession] = usePersisted('session', null) // { id } of the signed-in customer
  const [cartOpen, setCartOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  const toast = useCallback((text, kind = 'ok') => {
    const id = ++toastId.current
    setToasts(t => [...t, { id, text, kind }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800)
  }, [])

  // Theme: follow the viewer's light/dark when set to auto.
  const skin = skinPref || themeCfg.default
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSystemDark(mq.matches)
    mq.addEventListener('change', on)
    const root = document.documentElement
    const mo = new MutationObserver(() => setSystemDark(root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches))
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    if (root.dataset.theme) setSystemDark(root.dataset.theme === 'dark')
    return () => { mq.removeEventListener('change', on); mo.disconnect() }
  }, [])
  // Only light and dark now. Old 'brand' choices fall back to light.
  const resolvedSkin = skin === 'dark' || (skin === 'auto' && systemDark) ? 'dark' : 'light'
  useEffect(() => {
    const root = document.documentElement
    root.dataset.skin = resolvedSkin
    root.style.setProperty('--brand-royal', themeCfg.royal)
    root.style.setProperty('--brand-royal-deep', shade(themeCfg.royal, -0.4))
    root.style.setProperty('--brand-sun', themeCfg.sun)
  }, [resolvedSkin, themeCfg])

  const addToCart = useCallback((productId, cut, weight) => {
    setCart(c => {
      const i = c.findIndex(x => x.productId === productId && x.cut === cut)
      if (i >= 0) { const n = [...c]; n[i] = { ...n[i], weight: +(n[i].weight + weight).toFixed(1) }; return n }
      return [...c, { productId, cut, weight }]
    })
  }, [setCart])
  const setCartWeight = (productId, cut, weight) =>
    setCart(c => weight <= 0 ? c.filter(x => !(x.productId === productId && x.cut === cut)) : c.map(x => x.productId === productId && x.cut === cut ? { ...x, weight } : x))
  const removeFromCart = (productId, cut) => setCart(c => c.filter(x => !(x.productId === productId && x.cut === cut)))

  const cartLines = useMemo(() => cart.filter(x => productById[x.productId]).map(x => lineItem(productById[x.productId], x.cut, x.weight)), [cart, productById])
  const subtotal = cartLines.reduce((s, x) => s + x.lineTotal, 0)
  const area = delivery.area ? areaById[delivery.area] : null
  const deliveryFee = !area || subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_OVER ? 0 : area.fee
  const promoOk = promo && promo.active && subtotal >= promo.minOrder
  const promoDiscount = promoOk ? Math.round(subtotal * promo.percent / 100) : 0
  const applyPromo = code => {
    const p = promos.find(x => x.code.toLowerCase() === code.trim().toLowerCase() && x.active)
    if (!p) return 'That code is not valid'
    if (subtotal < p.minOrder) return `This code needs an order of Rs ${p.minOrder.toLocaleString()} or more`
    setPromo(p); return null
  }

  const placeOrder = ({ customer: c, slot, payment, source = 'Web', items, by = 'Customer' }) => {
    const lines = items || cartLines
    const sub = lines.reduce((s, x) => s + x.lineTotal, 0)
    const ar = areaById[c.area]
    const fee = sub >= FREE_DELIVERY_OVER ? 0 : ar?.fee ?? 0
    const disc = !items && promoOk ? promoDiscount : 0
    const nums = orders.map(o => +o.no.split('-')[1])
    const no = `SRL-${(nums.length ? Math.max(...nums) : 10230) + 1}`
    const now = new Date().toISOString()
    const order = {
      no, createdAt: now, source, customer: c, items: lines, subtotal: sub, deliveryFee: fee, promo: disc ? { code: promo.code, amount: disc } : null, total: sub + fee - disc,
      slot, payment, status: 'Pending', riderId: null,
      history: [{ status: 'Pending', at: now, by }],
      notices: { email: c.email ? now : null, sms: now },
    }
    setOrders(o => [order, ...o])
    if (!items) { setCart([]); setPromo(null) }
    return order
  }

  const updateOrder = (no, fn) => setOrders(os => os.map(o => o.no === no ? fn(o) : o))
  const setStatus = (no, status, by = staff?.name || 'Staff') =>
    updateOrder(no, o => ({ ...o, status, payment: status === 'Delivered' ? { ...o.payment, status: 'Paid' } : o.payment, history: [...o.history, { status, at: new Date().toISOString(), by }] }))
  const assignRider = (no, riderId, by = staff?.name || 'Staff') =>
    updateOrder(no, o => ({ ...o, riderId, trip: null, status: 'Assigned', history: [...o.history, { status: 'Assigned', at: new Date().toISOString(), by, note: riders.find(r => r.id === riderId)?.name }] }))

  // A trip = up to 3 orders one rider takes in one run. Stops keep the order chosen by staff.
  const assignTrip = (nos, riderId, by = staff?.name || 'Staff') => {
    const n = orders.reduce((m, o) => Math.max(m, o.trip ? +o.trip.id.slice(1) : 0), 0) + 1
    const id = `T${n}`, at = new Date().toISOString(), note = riders.find(r => r.id === riderId)?.name
    setOrders(os => os.map(o => {
      const i = nos.indexOf(o.no)
      if (i < 0) return o
      return { ...o, riderId, status: 'Assigned', trip: { id, stop: i + 1, of: nos.length }, history: [...o.history, { status: 'Assigned', at, by, note: `${note}, trip ${id} stop ${i + 1} of ${nos.length}` }] }
    }))
    return id
  }

  const me = session ? accounts.find(a => a.id === session.id) || null : null
  // One sign-in for everyone: customers go back to the shop, staff to the dashboard, riders to the rider app.
  const signIn = (login, password) => {
    const id = login.trim().toLowerCase()
    const byPhone = phoneOk(id) ? digits(id) : null
    const c = accounts.find(a => a.email.toLowerCase() === id || (byPhone && a.phone === byPhone))
    if (c) {
      if (c.password !== password) return { error: 'The password is not right. Try again or reset it.' }
      setSession({ id: c.id }); return { kind: 'customer', user: c }
    }
    // Staff and riders: accounts managed on the Users page. Older saved demo data may miss a password, so fall back to the seed list.
    const u = users.find(a => a.email.toLowerCase() === id)
    const seed = STAFF_ACCOUNTS.find(a => a.email === id)
    const st = u ? { ...u, password: u.password ?? seed?.password } : seed
    if (st) {
      if (u && !u.active) return { error: 'This account is turned off. Ask a manager to turn it back on.' }
      if (st.password !== password) return { error: 'The password is not right. Try again or reset it.' }
      const entry = { at: new Date().toISOString(), device: navigator.userAgent.includes('Mobile') ? 'Phone browser' : 'Desktop browser', ok: true }
      setUsers(us => us.map(x => x.id === st.id ? { ...x, logins: [entry, ...(x.logins || [])].slice(0, 20) } : x))
      setStaff({ id: st.id, name: st.name, role: st.role, riderId: st.riderId })
      if (st.riderId) try { localStorage.setItem('sirilak.v3.riderApp', st.riderId) } catch { /* storage off */ }
      return { kind: st.riderId ? 'rider' : 'staff', user: st }
    }
    return { error: 'We could not find an account with that email or mobile number.' }
  }
  const findAccount = ({ email, phone }) => accounts.find(a => (email && a.email.toLowerCase() === email.trim().toLowerCase()) || (phone && a.phone === digits(phone)))
  const signUp = data => {
    const a = { id: 'c' + Date.now().toString(36), ...data, phone: digits(data.phone), email: data.email.trim(), verified: true, createdAt: new Date().toISOString() }
    setAccounts(xs => [...xs, a]); setSession({ id: a.id }); return a
  }
  const resetPassword = (phone, pw) => setAccounts(xs => xs.map(a => a.phone === digits(phone) ? { ...a, password: pw } : a))
  const updateMe = patch => setAccounts(xs => xs.map(a => a.id === session?.id ? { ...a, ...patch } : a))
  const signOut = () => { setSession(null); setStaff(null); try { localStorage.removeItem('sirilak.v3.riderApp') } catch { /* storage off */ } }

  const resetDemo = () => {
    setProducts(PRODUCTS); setPromos(SEED_PROMOS)
    setOrders(seedOrders()); setRiders(SEED_RIDERS); setUsers(seedUsers()); setDeliveryCfg(DEFAULT_DELIVERY); setLabels(DEFAULT_LABELS)
    setCart([]); setThemeCfg({ default: 'auto', royal: '#344a92', sun: '#f2d022' })
    toast('Demo data reset')
  }

  const value = {
    products, setProducts, productById, promos, setPromos, promo, setPromo, applyPromo, promoDiscount, promoOk, flyer, setFlyer,
    cart, cartLines, subtotal, deliveryFee, area, addToCart, setCartWeight, removeFromCart, cartOpen, setCartOpen,
    orders, setOrders, placeOrder, setStatus, assignRider, assignTrip, updateOrder,
    riders, setRiders, users, setUsers, deliveryCfg, setDeliveryCfg, deliveryLive, labels, setLabels,
    delivery, setDelivery,
    skin, skinPref, setSkinPref, resolvedSkin, themeCfg, setThemeCfg, themeVotes, setThemeVotes,
    consent, setConsent, customer, setCustomer, staff, setStaff,
    accounts, me, signIn, signUp, signOut, updateMe, findAccount, resetPassword,
    toast, toasts, resetDemo,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Staff list with sign-in details: the seed users plus every demo staff and rider account.
function seedUsers() {
  const list = SEED_USERS.map(u => ({ ...u, password: STAFF_ACCOUNTS.find(a => a.id === u.id)?.password ?? 'Staff@123' }))
  for (const a of STAFF_ACCOUNTS) if (!list.some(u => u.id === a.id)) list.push({ ...a, active: true })
  return list.map(u => ({ ...u, logins: fakeLogins(u.id) }))
}

function fakeLogins(seed) {
  const out = []
  const n = Date.now()
  const devices = ['Chrome on Windows', 'Safari on iPhone', 'Chrome on Android', 'Edge on Windows']
  for (let i = 0; i < 5; i++) {
    out.push({ at: new Date(n - (i * 26 + seed.charCodeAt(1) * 3) * 3600e3).toISOString(), device: devices[(i + seed.length) % devices.length], ok: i !== 3 })
  }
  return out
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map(c => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt))))
  return '#' + ch.map(c => c.toString(16).padStart(2, '0')).join('')
}

// WCAG contrast ratio between two hex colours
export function contrast(a, b) {
  const lum = hex => {
    const n = parseInt(hex.slice(1), 16)
    const [r, g, bl] = [n >> 16, (n >> 8) & 255, n & 255].map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
