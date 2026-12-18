// Demo sign-in accounts. Prototype only: passwords are kept in plain text in this file and in the
// browser. The live system stores hashed passwords on the server and never ships them to the browser.

// Customers can also sign up for a new account on the site.
export const DEMO_CUSTOMERS = [
  { id: 'c1', name: 'Amaya Perera', phone: '0771234567', email: 'amaya@example.com', password: 'Customer@123', address: '12/4, Temple Road, near the Keells', area: 'nugegoda', verified: true, createdAt: '2026-11-02T09:12:00.000Z' },
  { id: 'c2', name: 'Kasun Silva', phone: '0712345678', email: 'kasun@example.com', password: 'Customer@123', address: '45, Lake Drive', area: 'battaramulla', verified: true, createdAt: '2026-11-20T14:40:00.000Z' },
]

// Staff and riders sign in on the same page and are sent to their own area.
export const STAFF_ACCOUNTS = [
  { id: 'u1', name: 'Dilini Jayasinghe', email: 'dilini@sirilak.lk', password: 'Admin@123', role: 'Admin' },
  { id: 'u2', name: 'Ruwan Bandara', email: 'ruwan@sirilak.lk', password: 'Manager@123', role: 'Manager' },
  { id: 'u3', name: 'Ishara Wickrama', email: 'ishara@sirilak.lk', password: 'Staff@123', role: 'Order staff' },
  { id: 'u4', name: 'Nuwan Perera', email: 'nuwan.rider@sirilak.lk', password: 'Rider@123', role: 'Rider', riderId: 'r1' },
  { id: 'u6', name: 'Kasun Fernando', email: 'kasun.rider@sirilak.lk', password: 'Rider@123', role: 'Rider', riderId: 'r2' },
  { id: 'u7', name: 'Tharindu Silva', email: 'tharindu.rider@sirilak.lk', password: 'Rider@123', role: 'Rider', riderId: 'r4' },
]

export const digits = p => (p || '').replace(/\D/g, '').replace(/^94/, '0')
export const phoneOk = p => /^07\d{8}$/.test(digits(p))
export const prettyPhone = p => { const d = digits(p); return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : p }
