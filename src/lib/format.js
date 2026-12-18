export const lkr = n => 'Rs ' + Math.round(n).toLocaleString('en-LK')
export const kg = n => (n < 1 ? `${Math.round(n * 1000)} g` : `${+n.toFixed(2)} kg`)
export const dt = iso => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
export const dshort = iso => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const time = iso => new Date(iso).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })
export function caughtLabel(days) {
  if (days === 0) return 'Landed today'
  if (days === 1) return 'Landed yesterday'
  return `Frozen ${days} days ago`
}
export const mapsLink = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
export const cls = (...a) => a.filter(Boolean).join(' ')
// Google Maps directions through several stops, in order.
export const routeLink = pts => {
  const enc = p => `${p.lat},${p.lng}`
  const dest = pts.at(-1), way = pts.slice(0, -1)
  return `https://www.google.com/maps/dir/?api=1&destination=${enc(dest)}${way.length ? `&waypoints=${way.map(enc).join('%7C')}` : ''}&travelmode=driving`
}
