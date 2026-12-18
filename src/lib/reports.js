import { CATEGORIES, ymd } from '../data/catalog.js'

const catLabel = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label]))

export function inRange(orders, from, to) {
  return orders.filter(o => { const d = ymd(new Date(o.createdAt)); return d >= from && d <= to })
}

const sold = o => o.status !== 'Cancelled'

export function dailySales(orders, from, to) {
  const map = {}
  for (let d = new Date(from + 'T00:00'); ymd(d) <= to; d.setDate(d.getDate() + 1)) map[ymd(d)] = { date: ymd(d), orders: 0, kg: 0, revenue: 0 }
  for (const o of inRange(orders, from, to).filter(sold)) {
    const r = map[ymd(new Date(o.createdAt))]; if (!r) continue
    r.orders++; r.kg += o.items.reduce((s, x) => s + x.weight, 0); r.revenue += o.total
  }
  return Object.values(map).map(r => ({ ...r, kg: +r.kg.toFixed(1) }))
}

export function itemSales(orders, from, to) {
  const map = {}
  for (const o of inRange(orders, from, to).filter(sold)) for (const x of o.items) {
    const r = map[x.productId] ||= { item: `${x.name} (${x.en})`, category: catLabel[x.category], kg: 0, revenue: 0, orders: 0 }
    r.kg += x.weight; r.revenue += x.lineTotal; r.orders++
  }
  return Object.values(map).map(r => ({ ...r, kg: +r.kg.toFixed(1) })).sort((a, b) => b.revenue - a.revenue)
}

export function categorySales(orders, from, to) {
  const map = {}
  for (const o of inRange(orders, from, to).filter(sold)) for (const x of o.items) {
    const r = map[x.category] ||= { category: catLabel[x.category], kg: 0, revenue: 0 }
    r.kg += x.weight; r.revenue += x.lineTotal
  }
  const total = Object.values(map).reduce((s, r) => s + r.revenue, 0) || 1
  return Object.values(map).map(r => ({ ...r, kg: +r.kg.toFixed(1), share: +(r.revenue / total * 100).toFixed(1) })).sort((a, b) => b.revenue - a.revenue)
}

export function orderCounts(orders, from, to) {
  const map = {}
  for (let d = new Date(from + 'T00:00'); ymd(d) <= to; d.setDate(d.getDate() + 1)) map[ymd(d)] = { date: ymd(d), total: 0, web: 0, phone: 0, completed: 0, pending: 0, cancelled: 0 }
  for (const o of inRange(orders, from, to)) {
    const r = map[ymd(new Date(o.createdAt))]; if (!r) continue
    r.total++; o.source === 'Phone' ? r.phone++ : r.web++
    if (o.status === 'Delivered') r.completed++
    else if (o.status === 'Cancelled') r.cancelled++
    else r.pending++
  }
  return Object.values(map)
}
