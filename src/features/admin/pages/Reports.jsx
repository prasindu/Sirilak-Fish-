import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText, Copy, Loader2 } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { ymd } from '../../../data/catalog.js'
import { dailySales, itemSales, categorySales, orderCounts } from '../../../lib/reports.js'
import { lkr, cls } from '../../../lib/format.js'
import { reportPdf, reportXlsx } from '../../../lib/exporters.js'
import { Badge, Button, Input, Segmented } from '../../../components/ui/UI.jsx'
import { PageHead, th, td } from '../common.jsx'

const num = n => n.toLocaleString('en-LK')

// Each report: columns [key, heading, format, total?]
const REPORTS = {
  daily: {
    title: 'Daily sales (quantity)', fn: dailySales, bar: 'kg',
    cols: [['date', 'Date'], ['orders', 'Orders', num, true], ['kg', 'Kg sold', num, true], ['revenue', 'Sales (Rs)', num, true]],
  },
  items: {
    title: 'Item wise sales (sea food)', fn: itemSales, bar: 'revenue',
    cols: [['item', 'Item'], ['category', 'Category'], ['orders', 'Orders', num, true], ['kg', 'Kg sold', num, true], ['revenue', 'Sales (Rs)', num, true]],
  },
  category: {
    title: 'Category wise sales', fn: categorySales, bar: 'revenue',
    cols: [['category', 'Category'], ['kg', 'Kg sold', num, true], ['revenue', 'Sales (Rs)', num, true], ['share', 'Share %', v => `${v}%`]],
  },
  counts: {
    title: 'Order count by status', fn: orderCounts, bar: 'total',
    cols: [['date', 'Date'], ['total', 'Orders', num, true], ['web', 'Web', num, true], ['phone', 'Phone', num, true], ['completed', 'Completed', num, true], ['pending', 'Pending', num, true], ['cancelled', 'Cancelled', num, true]],
  },
}

export default function Reports() {
  const { orders, toast, staff } = useStore()
  const [busy, setBusy] = useState(null)
  const [kind, setKind] = useState('daily')
  const [from, setFrom] = useState(ymd(new Date(Date.now() - 6 * 864e5)))
  const [to, setTo] = useState(ymd(new Date()))
  const R = REPORTS[kind]
  const rows = useMemo(() => R.fn(orders, from, to), [R, orders, from, to])
  const totals = Object.fromEntries(R.cols.filter(c => c[3]).map(([k]) => [k, +rows.reduce((s, r) => s + r[k], 0).toFixed(1)]))
  const max = Math.max(1, ...rows.map(r => r[R.bar]))
  const preset = d => { setFrom(ymd(new Date(Date.now() - (d - 1) * 864e5))); setTo(ymd(new Date())) }

  const aoa = () => [
    [`Sirilak Sea Food · ${R.title}`],
    [`Date range: ${from} to ${to}`],
    [],
    R.cols.map(c => c[1]),
    ...rows.map(r => R.cols.map(([k]) => r[k])),
    R.cols.map(([k], i) => i === 0 ? 'Total' : (k in totals ? totals[k] : '')),
  ]

  // Column types for the branded files.
  const TYPE = { revenue: 'money', kg: 'kg', share: 'pct', date: 'text', item: 'text', category: 'text' }
  const fileCols = R.cols.map(([key, label, , total]) => ({ key, label, total, type: TYPE[key] || 'int' }))
  const fileRows = rows.map(r => ({ ...r, date: r.date ? new Date(r.date + 'T00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : r.date }))
  const summary = [
    totals.revenue != null && { label: 'Total sales', value: lkr(totals.revenue) },
    totals.orders != null && { label: 'Orders', value: totals.orders.toLocaleString('en-LK') },
    totals.total != null && { label: 'Orders', value: totals.total.toLocaleString('en-LK') },
    totals.kg != null && { label: 'Kg sold', value: `${totals.kg.toLocaleString('en-LK')} kg` },
    totals.completed != null && { label: 'Completed', value: String(totals.completed) },
    totals.cancelled != null && { label: 'Cancelled', value: String(totals.cancelled) },
    kind === 'items' && rows[0] && { label: 'Best seller', value: rows[0].item.split(' (')[0] },
  ].filter(Boolean).slice(0, 4)
  const job = { title: R.title, from, to, cols: fileCols, rows: fileRows, totals, summary, by: staff?.name, file: `sirilak-${kind}-${from}-to-${to}` }
  const run = async (what, fn) => {
    setBusy(what)
    try { await fn(job); toast(`${what} downloaded`) }
    catch { toast('This preview blocks downloads. Run the app on your computer to save the file.', 'warn') }
    finally { setBusy(null) }
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(aoa().map(r => r.join('\t')).join('\n')); toast('Table copied. Paste it into Excel.') }
    catch { toast('Copy was blocked by the browser', 'warn') }
  }

  return (
    <>
      <PageHead title="Reports" sub="Pick a report and dates. Download it as a branded PDF or Excel file with headings and totals.">
        <Button variant="ghost" onClick={copy}><Copy size={17} /> Copy table</Button>
        <Button variant="outline" disabled={!!busy || !rows.length} onClick={() => run('Excel file', reportXlsx)}>{busy === 'Excel file' ? <Loader2 size={18} className="animate-spin" /> : <FileSpreadsheet size={18} />} Download Excel</Button>
        <Button disabled={!!busy || !rows.length} onClick={() => run('PDF', reportPdf)}>{busy === 'PDF' ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />} Download PDF</Button>
      </PageHead>
      <Segmented id="rep" value={kind} onChange={setKind} options={[{ value: 'daily', label: 'Daily sales' }, { value: 'items', label: 'Item wise' }, { value: 'category', label: 'Category wise' }, { value: 'counts', label: 'Order count' }]} />
      <div className="mt-4 flex flex-wrap items-end gap-3 rounded-3xl border border-line bg-raised p-4">
        <label className="w-44"><span className="mb-1 block text-sm font-semibold">From</span><Input type="date" value={from} max={to} onChange={e => setFrom(e.target.value)} /></label>
        <label className="w-44"><span className="mb-1 block text-sm font-semibold">To</span><Input type="date" value={to} min={from} max={ymd(new Date())} onChange={e => setTo(e.target.value)} /></label>
        <div className="flex gap-1">
          {[[1, 'Today'], [7, '7 days'], [30, '30 days']].map(([d, l]) => <Button key={d} size="sm" variant="ghost" onClick={() => preset(d)}>{l}</Button>)}
        </div>
      </div>

      <motion.div key={kind + from + to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 overflow-x-auto rounded-3xl border border-line bg-raised">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="border-b border-line"><tr>{R.cols.map(([k, h]) => <th key={k} className={cls(th, k !== R.cols[0][0] && 'text-right')}>{h}</th>)}<th className={cls(th, 'w-48')} /></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-line">
                {R.cols.map(([k, , f], j) => (
                  <td key={k} className={cls(td, j ? 'tnum text-right' : 'font-semibold')}>
                    {f ? f(r[k]) : r[k]}
                    {kind === 'items' && j === 0 && i === 0 && <Badge tone="sun" className="ml-2">Best seller</Badge>}
                    {kind === 'items' && j === 0 && i === rows.length - 1 && rows.length > 2 && <Badge className="ml-2">Slowest</Badge>}
                  </td>
                ))}
                <td className={td}>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface">
                    <motion.div className="h-full rounded-full bg-royal" initial={{ width: 0 }} animate={{ width: `${r[R.bar] / max * 100}%` }} transition={{ duration: .6, delay: Math.min(i, 20) * .02 }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-surface font-bold">
              {R.cols.map(([k, , f], j) => <td key={k} className={cls(td, j && 'tnum text-right')}>{j === 0 ? 'Total' : k in totals ? (k === 'revenue' ? lkr(totals[k]) : f(totals[k])) : ''}</td>)}
              <td className={td} />
            </tr>
          </tfoot>
        </table>
        {rows.length === 0 && <p className="p-10 text-center text-muted">No sales in this range.</p>}
      </motion.div>
    </>
  )
}
