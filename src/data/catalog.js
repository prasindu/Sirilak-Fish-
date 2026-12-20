// Sample catalogue and reference data. All of it is demo data, to be replaced by the real backend.

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'deals', label: 'Deals' },
  { id: 'fish', label: 'Sea fish' },
  { id: 'prawns', label: 'Prawns' },
  { id: 'crab', label: 'Crab' },
  { id: 'squid', label: 'Squid' },
  { id: 'frozen', label: 'Frozen' },
]

// Cut options. yield = share of bought weight you get back after cleaning. fee = LKR per kg bought.
export const CUTS = {
  whole: { label: 'Whole, uncleaned', yield: 1, fee: 0, note: 'As it came off the boat' },
  cleaned: { label: 'Cleaned whole', yield: 0.85, fee: 0, note: 'Scaled and gutted, head on' },
  curry: { label: 'Curry cut', yield: 0.78, fee: 100, note: 'Bite-size pieces, ready for curry' },
  steaks: { label: 'Steaks', yield: 0.75, fee: 150, note: 'Thick cross-cut slices, for frying or grilling' },
  fillet: { label: 'Boneless fillet', yield: 0.5, fee: 300, note: 'Skin-on, no bones' },
  cubes: { label: 'Cubes', yield: 0.7, fee: 150, note: 'Even 3 cm cubes for devilled dishes' },
  shell: { label: 'Shell on', yield: 1, fee: 0, note: 'Head and shell on' },
  peeled: { label: 'Peeled and deveined', yield: 0.55, fee: 200, note: 'Tail on, ready to cook' },
  crabclean: { label: 'Cleaned and halved', yield: 0.8, fee: 150, note: 'Gills removed, cut in half' },
  rings: { label: 'Cleaned rings', yield: 0.65, fee: 150, note: 'Skin off, cut into rings' },
}

export const HARBOURS = ['Negombo', 'Beruwala', 'Galle', 'Mirissa', 'Trincomalee', 'Chilaw', 'Lagoon, Negombo']

// img: file name in src/assets/fish (real photo). Without one, an illustration is drawn.
// discount: percent off the price per kg, set by admin.
export const PRODUCTS = [
  { id: 'balaya', name: 'Balaya', en: 'Skipjack tuna', category: 'fish', pricePerKg: 1650, harbour: 'Beruwala', state: 'fresh', stockKg: 46, art: 'tuna', hue: ['#3d5a80', '#98c1d9'], cuts: ['whole', 'cleaned', 'curry', 'steaks', 'cubes'], badge: 'Best seller', desc: 'Firm, dark-fleshed tuna. The everyday favourite for ambul thiyal, curry and cutlets.' },
  { id: 'kelawalla', name: 'Kelawalla', en: 'Yellowfin tuna', category: 'fish', pricePerKg: 2850, harbour: 'Negombo', state: 'fresh', stockKg: 32, art: 'tuna', hue: ['#28536b', '#f4d35e'], cuts: ['cleaned', 'steaks', 'fillet', 'cubes'], desc: 'Mild, meaty loin with few bones. Great as thick steaks or seared cubes.' },
  { id: 'thora', name: 'Thora', en: 'Seer fish', category: 'fish', pricePerKg: 3850, harbour: 'Mirissa', state: 'fresh', stockKg: 18, art: 'long', hue: ['#5c7c8a', '#d9e4ea'], cuts: ['cleaned', 'steaks', 'fillet', 'curry'], badge: 'Premium', discount: 10, desc: 'The premium white fish of Sri Lanka. Sweet, flaky and perfect fried as slices.' },
  { id: 'thalapath', name: 'Thalapath', en: 'Sailfish', category: 'fish', pricePerKg: 3350, harbour: 'Galle', state: 'fresh', stockKg: 22, art: 'bill', hue: ['#1d3557', '#a8dadc'], cuts: ['steaks', 'fillet', 'curry', 'cubes'], desc: 'Lean, firm and boneless once cut. A classic for devilled fish and grilling.' },
  { id: 'paraw', name: 'Paraw', en: 'Giant trevally', category: 'fish', pricePerKg: 2550, harbour: 'Trincomalee', state: 'fresh', stockKg: 15, art: 'deep', hue: ['#6b705c', '#ddbea9'], cuts: ['whole', 'cleaned', 'steaks', 'curry'], desc: 'Rich, juicy flesh that holds together in a spicy red curry.' },
  { id: 'sawara', name: 'Sawara', en: 'Wahoo', category: 'fish', pricePerKg: 3150, harbour: 'Mirissa', state: 'fresh', stockKg: 12, art: 'long', hue: ['#1f4e79', '#bcd4e6'], cuts: ['cleaned', 'steaks', 'fillet'], desc: 'Firm white steaks with a clean taste. Excellent on the grill.' },
  { id: 'thabalaya', name: 'Thabalaya', en: 'Mangrove red snapper', category: 'fish', pricePerKg: 3250, harbour: 'Trincomalee', state: 'fresh', stockKg: 3, art: 'deep', hue: ['#a23e48', '#f4c7c3'], cuts: ['whole', 'cleaned', 'fillet', 'curry'], desc: 'Sweet, moist white flesh. Beautiful baked whole or as a mild curry.' },
  { id: 'atissa', name: 'Atissa', en: 'Spangled emperor', category: 'fish', pricePerKg: 2750, harbour: 'Galle', state: 'fresh', stockKg: 11, art: 'deep', hue: ['#7a8b5c', '#e7e3c8'], cuts: ['whole', 'cleaned', 'fillet'], desc: 'A reef fish with tender white flakes. Lovely fried whole.' },
  { id: 'jeelawa', name: 'Jeelawa', en: 'Barracuda', category: 'fish', pricePerKg: 2150, harbour: 'Negombo', state: 'fresh', stockKg: 16, art: 'long', hue: ['#5b6770', '#dde3e8'], cuts: ['cleaned', 'steaks', 'curry'], desc: 'Long, firm and meaty. Great for fish cutlets and spicy fries.' },
  { id: 'alagoduwa', name: 'Alagoduwa', en: 'Frigate tuna', category: 'fish', pricePerKg: 1350, harbour: 'Beruwala', state: 'fresh', stockKg: 28, art: 'tuna', hue: ['#2e4057', '#a9c6d8'], cuts: ['whole', 'cleaned', 'curry', 'cubes'], desc: 'Small, rich tuna that is perfect for ambul thiyal and dry curries.' },
  { id: 'kumbalawa', name: 'Kumbalawa', en: 'Indian mackerel', category: 'fish', pricePerKg: 1250, harbour: 'Negombo', state: 'fresh', stockKg: 30, art: 'small', hue: ['#2b4c7e', '#d8e2f0'], cuts: ['whole', 'cleaned', 'curry'], discount: 12, desc: 'Oily and full of flavour. Fry it crisp or make a thick red curry.' },
  { id: 'linna', name: 'Linna', en: 'Indian scad', category: 'fish', pricePerKg: 1150, harbour: 'Chilaw', state: 'fresh', stockKg: 34, art: 'small', hue: ['#3a5a78', '#d3dde6'], cuts: ['whole', 'cleaned', 'curry'], desc: 'A favourite home curry fish. Budget friendly and easy to cook.' },
  { id: 'bollaya', name: 'Bollaya', en: 'Bigeye scad', category: 'fish', pricePerKg: 1050, harbour: 'Chilaw', state: 'fresh', stockKg: 26, art: 'small', hue: ['#4f6d7a', '#dfe7ea'], cuts: ['whole', 'cleaned'], desc: 'Small and tasty. Fry whole for a quick rice and curry side.' },
  { id: 'salaya', name: 'Salaya', en: 'Goldstripe sardinella', category: 'fish', pricePerKg: 720, harbour: 'Chilaw', state: 'fresh', stockKg: 60, art: 'small', hue: ['#457b9d', '#e9f5f9'], cuts: ['whole', 'cleaned'], desc: 'Small, oily and full of flavour. Best fried crisp or in a sour curry.' },
  { id: 'hurulla', name: 'Hurulla', en: 'Spotted sardinella', category: 'fish', pricePerKg: 950, harbour: 'Negombo', state: 'fresh', stockKg: 38, art: 'small', hue: ['#52796f', '#cad2c5'], cuts: ['whole', 'cleaned'], desc: 'A family favourite. Easy to clean and great for frying.' },
  { id: 'godaya', name: 'Godaya', en: 'Grey mullet', category: 'fish', pricePerKg: 1850, harbour: 'Lagoon, Negombo', state: 'fresh', stockKg: 14, art: 'deep', hue: ['#6c757d', '#dee2e6'], cuts: ['whole', 'cleaned', 'curry'], desc: 'Lagoon fish with soft, mild flesh. Good in a coconut milk curry.' },
  { id: 'halmassa', name: 'Halmassa', en: 'Anchovy', category: 'fish', pricePerKg: 1450, harbour: 'Chilaw', state: 'fresh', stockKg: 20, art: 'small', hue: ['#8d99ae', '#edf2f4'], cuts: ['whole', 'cleaned'], desc: 'Tiny fish for a crunchy fry or a spicy tempered dish.' },
  { id: 'mora', name: 'Mora', en: 'Shark', category: 'fish', pricePerKg: 1950, harbour: 'Trincomalee', state: 'fresh', stockKg: 14, art: 'shark', hue: ['#5a6a80', '#dfe5ee'], cuts: ['steaks', 'curry', 'cubes'], desc: 'Boneless and firm, with no scales. Made for mora ambul thiyal and spicy white curries.' },
  { id: 'karawadu-isso', name: 'Karawadu Isso', en: 'Tiger prawns, 12 to 15 per kg', category: 'prawns', pricePerKg: 4400, harbour: 'Chilaw', state: 'fresh', stockKg: 14, art: 'prawn', hue: ['#e76f51', '#f4a261'], cuts: ['shell', 'peeled'], badge: 'Limited', desc: 'Big, sweet prawns. Made for the grill or a buttery garlic fry.' },
  { id: 'kiri-isso', name: 'Kiri Isso', en: 'White prawns', category: 'prawns', pricePerKg: 2650, harbour: 'Lagoon, Negombo', state: 'fresh', stockKg: 26, art: 'prawn', hue: ['#f28482', '#f6bd60'], cuts: ['shell', 'peeled'], discount: 15, desc: 'Lagoon prawns for curries, fried rice and isso wade.' },
  { id: 'weli-isso', name: 'Weli Isso', en: 'Spiny lobster', category: 'prawns', pricePerKg: 7800, harbour: 'Trincomalee', state: 'fresh', stockKg: 4, art: 'prawn', hue: ['#9c4f2c', '#f3c08b'], cuts: ['shell', 'crabclean'], badge: 'Limited', desc: 'Sweet, rich lobster meat. A treat on the grill with garlic butter.' },
  { id: 'kalapu-kakuluwo', name: 'Kalapu Kakuluwo', en: 'Lagoon mud crab', category: 'crab', pricePerKg: 4850, harbour: 'Lagoon, Negombo', state: 'fresh', stockKg: 9, art: 'crab', hue: ['#9c6644', '#e6ccb2'], cuts: ['whole', 'crabclean'], badge: 'Limited', desc: 'Heavy, meaty claws. The one for a proper Jaffna crab curry.' },
  { id: 'mal-kakuluwo', name: 'Mal Kakuluwo', en: 'Blue swimmer crab', category: 'crab', pricePerKg: 2950, harbour: 'Trincomalee', state: 'fresh', stockKg: 16, art: 'crab', hue: ['#3a86ff', '#bde0fe'], cuts: ['whole', 'crabclean'], desc: 'Sweet, delicate meat. Lovely in a light coconut curry.' },
  { id: 'dallo', name: 'Dallo', en: 'Squid', category: 'squid', pricePerKg: 2250, harbour: 'Galle', state: 'fresh', stockKg: 18, art: 'squid', hue: ['#9d8189', '#f4acb7'], cuts: ['whole', 'rings'], discount: 10, desc: 'For crispy batter-fried rings, devilled dallo and quick stir fries.' },
  { id: 'pothu-dallo', name: 'Pothu Dallo', en: 'Cuttlefish', category: 'squid', pricePerKg: 2450, harbour: 'Beruwala', state: 'fresh', stockKg: 20, art: 'squid', hue: ['#b5838d', '#ffcdb2'], cuts: ['whole', 'rings'], desc: 'Tender when cooked quick or slow. Try it devilled or in a black curry.' },
  { id: 'frozen-thora', name: 'Thora fillets', en: 'Frozen seer fish, vacuum packed', category: 'frozen', pricePerKg: 4250, harbour: 'Mirissa', state: 'frozen', stockKg: 30, art: 'fillet', hue: ['#8ecae6', '#e0f4ff'], cuts: ['fillet'], fixedYield: true, desc: 'Blast-frozen on landing day. Boneless, skinless portions of about 250 g.' },
  { id: 'frozen-isso', name: 'Peeled Isso', en: 'Frozen prawns, 500 g packs', category: 'frozen', pricePerKg: 3600, harbour: 'Chilaw', state: 'frozen', stockKg: 24, art: 'prawn', hue: ['#90e0ef', '#fde2e4'], cuts: ['peeled'], fixedYield: true, desc: 'Peeled and deveined, frozen in single layers so you use only what you need.' },
].map(p => ({ discount: 0, active: true, ...p }))

// Labels on product photos. Staff can pick, add or remove these in Products.
export const DEFAULT_LABELS = {
  fresh: ['Today’s catch', 'Landed this morning', 'Fresh'],
  highlight: ['Best seller', 'Premium', 'Limited', 'New', 'Chef’s pick', 'Weekend special'],
}

export const priceAfterDiscount = p => Math.round(p.pricePerKg * (1 - (p.discount || 0) / 100))

export const productById = Object.fromEntries(PRODUCTS.map(p => [p.id, p]))

export function cutYield(product, cutId) {
  if (product.fixedYield) return 1
  return CUTS[cutId]?.yield ?? 1
}

export const WEIGHTS = [0.5, 1, 1.5, 2, 3]

// Delivery areas, fees and time slots. Staff change these in the dashboard
// (Delivery setup page); the store calls applyDelivery() so every page sees the latest.
export const DEFAULT_AREAS = [
  { id: 'col1-4', name: 'Colombo 1 to 4', fee: 250, lat: 6.9147, lng: 79.8487 },
  { id: 'col5-8', name: 'Colombo 5 to 8', fee: 250, lat: 6.8935, lng: 79.8693 },
  { id: 'col9-15', name: 'Colombo 9 to 15', fee: 300, lat: 6.9497, lng: 79.8722 },
  { id: 'dehiwala', name: 'Dehiwala and Mount Lavinia', fee: 300, lat: 6.8389, lng: 79.8653 },
  { id: 'nugegoda', name: 'Nugegoda', fee: 300, lat: 6.8649, lng: 79.8997 },
  { id: 'maharagama', name: 'Maharagama', fee: 350, lat: 6.8480, lng: 79.9265 },
  { id: 'kotte', name: 'Kotte and Rajagiriya', fee: 300, lat: 6.9024, lng: 79.9046 },
  { id: 'battaramulla', name: 'Battaramulla', fee: 350, lat: 6.8997, lng: 79.9223 },
  { id: 'moratuwa', name: 'Moratuwa', fee: 400, lat: 6.7730, lng: 79.8816 },
  { id: 'wattala', name: 'Wattala and Kelaniya', fee: 350, lat: 6.9894, lng: 79.8913 },
  { id: 'negombo', name: 'Negombo', fee: 300, lat: 7.2083, lng: 79.8358 },
  { id: 'kadawatha', name: 'Kadawatha and Ragama', fee: 400, lat: 7.0011, lng: 79.9529 },
].map(a => ({ active: true, ...a }))

export const DEFAULT_DELIVERY = {
  areas: DEFAULT_AREAS,
  times: [
    { id: 'am', label: '7 to 10 AM', start: 7, end: 10, capacity: 12, active: true },
    { id: 'mid', label: '10 AM to 1 PM', start: 10, end: 13, capacity: 12, active: true },
    { id: 'pm', label: '4 to 7 PM', start: 16, end: 19, capacity: 15, active: true },
  ],
  daysAhead: 3, // today plus the next days customers can book
  cutoffHours: 3, // a slot closes this many hours before it starts
  closedWeekdays: [], // 0 = Sunday
  closed: {}, // "2026-12-17|10 AM to 1 PM": true when staff close one slot by hand
}

// Live copies. AREAS lists only areas open to customers; areaById keeps every area so old orders still show a name.
export const AREAS = DEFAULT_AREAS.filter(a => a.active)
export const areaById = Object.fromEntries(DEFAULT_AREAS.map(a => [a.id, a]))
export const DELIVERY = { ...DEFAULT_DELIVERY, taken: {} }
export const FREE_DELIVERY_OVER = 8000

export function applyDelivery(cfg, orders = []) {
  AREAS.splice(0, AREAS.length, ...cfg.areas.filter(a => a.active))
  for (const a of cfg.areas) areaById[a.id] = a
  const taken = {}
  for (const o of orders) if (o.status !== 'Cancelled' && o.slot?.date) { const k = `${o.slot.date}|${o.slot.time}`; taken[k] = (taken[k] || 0) + 1 }
  Object.assign(DELIVERY, cfg, { taken })
}

export const hourLabel = h => { const x = h % 12 || 12; return `${x} ${h < 12 || h === 24 ? 'AM' : 'PM'}` }

// Slots for today and the next days. A slot closes cutoffHours before it starts and is full at capacity.
export function upcomingSlots(now = new Date()) {
  const out = []
  const times = DELIVERY.times.filter(t => t.active).sort((a, b) => a.start - b.start)
  for (let d = 0; d < DELIVERY.daysAhead; d++) {
    const day = new Date(now)
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() + d)
    if (DELIVERY.closedWeekdays.includes(day.getDay())) continue
    const dayLabel = d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : day.toLocaleDateString('en-GB', { weekday: 'long' })
    for (const t of times) {
      const start = new Date(day); start.setHours(t.start)
      const key = `${ymd(day)}|${t.label}`
      const open = start.getTime() - now.getTime() > DELIVERY.cutoffHours * 3600e3
      const booked = DELIVERY.taken[key] || 0
      out.push({ id: `${ymd(day)}-${t.id}`, key, date: ymd(day), dayLabel, time: t.label, open, booked, capacity: t.capacity, closedByStaff: !!DELIVERY.closed[key], full: !!DELIVERY.closed[key] || booked >= t.capacity })
    }
  }
  return out
}

export function ymd(d) {
  const z = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}

export const STATUSES = ['Pending', 'Confirmed', 'Assigned', 'Out for Delivery', 'Delivered', 'Cancelled']

export const PAYMENT_METHODS = [
  { id: 'COD', label: 'Cash on delivery', note: 'Pay the rider in cash or by card' },
  { id: 'CARD', label: 'Visa or Mastercard', note: 'Pay now with your debit or credit card', cards: true },
  { id: 'PayHere', label: 'Card or eZ Cash with PayHere', note: 'Visa, Mastercard, Amex, Genie, eZ Cash', cards: true },
  { id: 'WEBXPAY', label: 'Bank card with WEBXPAY', note: 'Local bank cards and LankaQR' },
]

export const SEED_RIDERS = [
  { id: 'r1', name: 'Nuwan Perera', phone: '077 412 3381', vehicle: 'Motorbike · CBA-4471', active: true, available: true },
  { id: 'r2', name: 'Kasun Fernando', phone: '071 908 2245', vehicle: 'Motorbike · BFX-1209', active: true, available: true },
  { id: 'r3', name: 'Mohamed Rizwan', phone: '076 553 9012', vehicle: 'Three-wheeler · QA-6628', active: true, available: false },
  { id: 'r4', name: 'Tharindu Silva', phone: '070 221 7764', vehicle: 'Chilled van · LJ-3390', active: true, available: true },
  { id: 'r5', name: 'Saman Kumara', phone: '078 664 0157', vehicle: 'Motorbike · BEQ-8812', active: false, available: false },
]

export const ROLES = {
  Admin: ['dashboard', 'orders', 'products', 'delivery', 'phone', 'riders', 'reports', 'users', 'themes'],
  Manager: ['dashboard', 'orders', 'products', 'delivery', 'phone', 'riders', 'reports', 'users'],
  'Order staff': ['dashboard', 'orders', 'products', 'delivery', 'phone', 'riders'],
  Rider: ['deliveries'],
}

export const SEED_USERS = [
  { id: 'u1', name: 'Dilini Jayasinghe', email: 'dilini@sirilak.lk', role: 'Admin', active: true },
  { id: 'u2', name: 'Ruwan Bandara', email: 'ruwan@sirilak.lk', role: 'Manager', active: true },
  { id: 'u3', name: 'Ishara Wickrama', email: 'ishara@sirilak.lk', role: 'Order staff', active: true },
  { id: 'u4', name: 'Nuwan Perera', email: 'nuwan.rider@sirilak.lk', role: 'Rider', active: true, riderId: 'r1' },
  { id: 'u5', name: 'Chamari Dias', email: 'chamari@sirilak.lk', role: 'Order staff', active: false },
]

const FIRST = ['Amaya', 'Nimal', 'Shehan', 'Fathima', 'Kavindi', 'Roshan', 'Dinithi', 'Ashan', 'Priya', 'Lahiru', 'Hiruni', 'Sajith', 'Malith', 'Tharushi', 'Imran', 'Anjali']
const LAST = ['Perera', 'Silva', 'Fernando', 'Jayawardena', 'Rajapaksha', 'Mendis', 'Gunasekara', 'Nazeer', 'Wijesinghe', 'de Alwis', 'Herath', 'Kumari']
const STREETS = ['Galle Road', 'Station Road', 'Temple Road', 'High Level Road', 'Duplication Road', 'Stanley Tilakaratne Mawatha', 'Old Kottawa Road', 'Lake Drive', 'Church Street', 'Hospital Road']

function rng(seed) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

// About 30 days of demo orders, so the dashboard and reports have something to show.
export function seedOrders(now = new Date()) {
  const r = rng(20261215)
  const pick = a => a[Math.floor(r() * a.length)]
  const orders = []
  let no = 10230
  for (let d = 29; d >= 0; d--) {
    const day = new Date(now); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() - d)
    const count = d === 0 ? 9 : 4 + Math.floor(r() * 6) + (day.getDay() === 0 || day.getDay() === 6 ? 3 : 0)
    for (let i = 0; i < count; i++) {
      const at = new Date(day); at.setHours(6 + Math.floor(r() * 12), Math.floor(r() * 60))
      if (d === 0) at.setTime(now - (10 + i * 25 + Math.floor(r() * 20)) * 60000) // keep today's demo queue full at any hour
      if (at > now) continue
      const nItems = 1 + Math.floor(r() * 3)
      const items = []
      for (let k = 0; k < nItems; k++) {
        const p = r() < 0.35 ? PRODUCTS[0] : pick(PRODUCTS)
        if (items.some(x => x.productId === p.id)) continue
        const cut = pick(p.cuts)
        const weight = pick([0.5, 1, 1, 1.5, 2])
        items.push(lineItem(p, cut, weight))
      }
      const area = pick(AREAS)
      const subtotal = items.reduce((s, x) => s + x.lineTotal, 0)
      const deliveryFee = subtotal >= FREE_DELIVERY_OVER ? 0 : area.fee
      let status
      if (d > 0) status = r() < 0.08 ? 'Cancelled' : 'Delivered'
      else status = ['Pending', 'Confirmed', 'Confirmed', 'Pending', 'Confirmed', 'Assigned', 'Out for Delivery', 'Delivered', 'Delivered'][i] || 'Delivered'
      const rider = ['Assigned', 'Out for Delivery', 'Delivered'].includes(status) ? pick(SEED_RIDERS.slice(0, 4)).id : null
      const history = buildHistory(status, at, r)
      const name = `${pick(FIRST)} ${pick(LAST)}`
      orders.push({
        no: `SRL-${no++}`,
        createdAt: at.toISOString(),
        source: r() < 0.22 ? 'Phone' : 'Web',
        customer: {
          name,
          phone: `07${Math.floor(r() * 9)} ${100 + Math.floor(r() * 899)} ${1000 + Math.floor(r() * 8999)}`,
          email: r() < 0.7 ? `${name.split(' ')[0].toLowerCase()}${Math.floor(r() * 90)}@example.com` : '',
          address: `${1 + Math.floor(r() * 220)}, ${pick(STREETS)}`,
          area: area.id,
          lat: +(area.lat + (r() - 0.5) * 0.02).toFixed(5),
          lng: +(area.lng + (r() - 0.5) * 0.02).toFixed(5),
        },
        items, subtotal, deliveryFee, total: subtotal + deliveryFee,
        slot: { date: ymd(d === 0 ? now : day), time: pick(['7 to 10 AM', '10 AM to 1 PM', '4 to 7 PM']) },
        payment: { method: pick(['COD', 'COD', 'PayHere', 'WEBXPAY']), status: status === 'Delivered' ? 'Paid' : 'Pending' },
        status, riderId: rider, history,
        notices: { email: at.toISOString(), sms: at.toISOString() },
      })
    }
  }
  orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  // Give the demo customer Amaya (c1) a history: one order on the way and a few older ones.
  const amaya = { name: 'Amaya Perera', phone: '077 123 4567', email: 'amaya@example.com', address: '12/4, Temple Road, near the Keells', area: 'nugegoda', accountId: 'c1', lat: 6.8649, lng: 79.8997 }
  const pickFor = [orders.find(o => o.status === 'Out for Delivery'), ...orders.filter(o => o.status === 'Delivered').filter((_, i) => i % 23 === 5).slice(0, 4), orders.find(o => o.status === 'Cancelled')]
  for (const o of pickFor.filter(Boolean)) o.customer = { ...o.customer, ...amaya }
  return orders
}

function buildHistory(status, at, r = Math.random) {
  const flow = ['Pending', 'Confirmed', 'Assigned', 'Out for Delivery', 'Delivered']
  const h = []
  const t = new Date(at)
  if (status === 'Cancelled') {
    h.push({ status: 'Pending', at: t.toISOString(), by: 'Customer' })
    t.setMinutes(t.getMinutes() + 25)
    h.push({ status: 'Cancelled', at: t.toISOString(), by: 'Ishara Wickrama' })
    return h
  }
  const gaps = [0, 8 + Math.floor(r() * 15), 25 + Math.floor(r() * 35), 30 + Math.floor(r() * 60), 20 + Math.floor(r() * 50)]
  const by = ['Customer', 'Ishara Wickrama', 'Ishara Wickrama', 'Rider', 'Rider']
  for (let i = 0; i <= flow.indexOf(status); i++) {
    t.setMinutes(t.getMinutes() + gaps[i])
    h.push({ status: flow[i], at: t.toISOString(), by: by[i] })
  }
  return h
}

export function lineItem(p, cut, weight) {
  const y = cutYield(p, cut)
  const cutFee = p.fixedYield ? 0 : (CUTS[cut]?.fee ?? 0)
  const unit = priceAfterDiscount(p)
  const lineTotal = Math.round((unit + cutFee) * weight)
  return {
    productId: p.id, name: p.name, en: p.en, category: p.category, cut, cutLabel: CUTS[cut]?.label ?? cut,
    weight, netWeight: +(weight * y).toFixed(2), pricePerKg: unit, listPrice: p.pricePerKg, discount: p.discount || 0, cutFee, lineTotal,
  }
}
