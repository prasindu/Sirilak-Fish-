import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Plus, Pencil, Search, Percent, Trash2, ImagePlus, Tag, X, Sparkles } from 'lucide-react'
import { useStore } from '../../../lib/store.jsx'
import { CATEGORIES, CUTS, priceAfterDiscount } from '../../../data/catalog.js'
import { lkr, cls } from '../../../lib/format.js'
import { Badge, Button, Field, Input, Modal, Select } from '../../../components/ui/UI.jsx'
import ProductImage from '../../../components/product/ProductImage.jsx'
import { PageHead, Panel, th, td } from '../common.jsx'
import { Toggle } from './Riders.jsx'

const slug = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const HARBOURS = ['Beruwala', 'Negombo', 'Mirissa', 'Galle', 'Trincomalee', 'Jaffna']

// Shrink an uploaded photo in the browser so it fits in demo storage.
function readPhoto(file) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onerror = rej
    r.onload = () => {
      const img = new Image()
      img.onerror = rej
      img.onload = () => {
        const w = Math.min(800, img.width), h = Math.round(img.height * w / img.width)
        const c = document.createElement('canvas'); c.width = w; c.height = h
        c.getContext('2d').drawImage(img, 0, 0, w, h)
        res(c.toDataURL('image/jpeg', 0.78))
      }
      img.src = r.result
    }
    r.readAsDataURL(file)
  })
}

const blank = () => ({ id: '', name: '', en: '', category: 'fish', pricePerKg: '', harbour: 'Beruwala', state: 'fresh', stockKg: 20, art: 'tuna', hue: ['#3d5a80', '#98c1d9'], cuts: ['whole', 'cleaned', 'curry'], desc: '', discount: 0, active: true, isNew: true })

function NumCell({ value, onSave, suffix, label, max }) {
  const [v, setV] = useState(String(value))
  const commit = () => {
    const n = Math.max(0, Math.min(max ?? Infinity, Math.round(+v || 0)))
    setV(String(n)); if (n !== value) onSave(n)
  }
  return (
    <label className="flex items-center gap-1">
      <input aria-label={label} value={v} inputMode="numeric" onChange={e => setV(e.target.value.replace(/[^0-9]/g, ''))} onBlur={commit} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()}
        className="tnum h-9 w-20 rounded-lg border border-line bg-raised px-2 text-right outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
      {suffix && <span className="text-xs text-muted">{suffix}</span>}
    </label>
  )
}

export default function Products() {
  const { products, setProducts, promos, setPromos, labels, setLabels, toast } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [edit, setEdit] = useState(null)
  const [bulk, setBulk] = useState(false)
  const [newPromo, setNewPromo] = useState({ code: '', percent: 10, minOrder: 3000 })

  const list = useMemo(() => products.filter(p => (cat === 'all' || p.category === cat) && `${p.name} ${p.en}`.toLowerCase().includes(q.toLowerCase())), [products, q, cat])
  const patch = (id, p) => setProducts(ps => ps.map(x => x.id === id ? { ...x, ...p } : x))

  const save = async p => {
    if (!p.name || !p.pricePerKg) return
    const id = p.isNew ? (slug(p.name) || `item-${Date.now()}`) : p.id
    if (p.isNew && products.some(x => x.id === id)) { toast('An item with this name already exists'); return }
    const { isNew, ...rest } = p
    const item = { ...rest, id, pricePerKg: +p.pricePerKg, stockKg: +p.stockKg, discount: +p.discount || 0, cuts: p.cuts.length ? p.cuts : ['whole'] }
    setProducts(ps => isNew ? [item, ...ps] : ps.map(x => x.id === id ? item : x))
    toast(`${item.name} ${isNew ? 'added' : 'saved'}`); setEdit(null)
  }
  const remove = p => { setProducts(ps => ps.filter(x => x.id !== p.id)); toast(`${p.name} removed`); setEdit(null) }

  const onSale = products.filter(p => p.discount > 0).length
  const hidden = products.filter(p => !p.active).length

  return (
    <>
      <PageHead title="Products and prices" sub="Change prices, give discounts, add new items and hide what is sold out.">
        <Button variant="ghost" onClick={() => setBulk(true)}><Percent size={18} /> Sale on a category</Button>
        <Button onClick={() => setEdit(blank())}><Plus size={18} /> Add item</Button>
      </PageHead>

      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <Badge tone="royal">{products.length} items</Badge>
        <Badge tone="sun">{onSale} on discount</Badge>
        {hidden > 0 && <Badge>{hidden} hidden from shop</Badge>}
      </div>

      <Panel className="mb-6 !p-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by Sinhala or English name" className="pl-10" aria-label="Search items" />
          </div>
          <div className="w-full sm:w-44 sm:shrink-0"><Select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category">{CATEGORIES.filter(c => c.id !== 'deals').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</Select></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface"><tr><th className={th}>Item</th><th className={th}>Price per kg (Rs)</th><th className={th}>Discount</th><th className={th}>Customer pays</th><th className={th}>Labels on photo</th><th className={th}>Stock</th><th className={th}>In shop</th><th className={th}></th></tr></thead>
            <tbody>
              {list.map((p, i) => (
                <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i, 12) * .02 }} className={cls('border-t border-line', !p.active && 'opacity-55')}>
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <span className="block size-12 shrink-0 overflow-hidden rounded-xl"><ProductImage p={p} artClass="w-[85%]" /></span>
                      <div><p className="font-bold">{p.name}</p><p className="text-xs text-muted">{p.en} · {p.state === 'frozen' ? 'Frozen' : 'Fresh'}</p></div>
                    </div>
                  </td>
                  <td className={td}><NumCell key={`p${p.pricePerKg}`} value={p.pricePerKg} label={`Price of ${p.name}`} onSave={n => { patch(p.id, { pricePerKg: n }); toast(`${p.name} price is now ${lkr(n)}/kg`) }} /></td>
                  <td className={td}><NumCell key={`d${p.discount}`} value={p.discount} max={90} suffix="%" label={`Discount on ${p.name}`} onSave={n => { patch(p.id, { discount: n }); toast(n ? `${n}% off ${p.name}` : `Discount removed from ${p.name}`) }} /></td>
                  <td className={td}>
                    <span className="tnum font-bold">{lkr(priceAfterDiscount(p))}</span>
                    {p.discount > 0 && <span className="tnum ml-2 text-xs text-muted line-through">{lkr(p.pricePerKg)}</span>}
                  </td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      {p.state === 'frozen' ? <span className="inline-flex h-9 w-36 items-center px-2 text-xs text-muted">Frozen (fixed)</span> :
                        <LabelPick tone="ok" label={`Freshness label for ${p.name}`} value={p.freshLabel ?? 'Today’s catch'} options={labels.fresh} onChange={v => { patch(p.id, { freshLabel: v }); toast(v ? `${p.name} shows “${v}”` : `Freshness label off for ${p.name}`) }} />}
                      <LabelPick tone="sun" label={`Highlight label for ${p.name}`} value={p.badge || ''} options={labels.highlight} onChange={v => { patch(p.id, { badge: v || undefined }); toast(v ? `${p.name} shows “${v}”` : `Highlight removed from ${p.name}`) }} />
                    </div>
                  </td>
                  <td className={td}><NumCell key={`s${p.stockKg}`} value={p.stockKg} suffix="kg" label={`Stock of ${p.name}`} onSave={n => patch(p.id, { stockKg: n })} /></td>
                  <td className={td}><Toggle on={p.active} onChange={v => { patch(p.id, { active: v }); toast(v ? `${p.name} is back in the shop` : `${p.name} hidden from the shop`) }} label={`Show ${p.name} in shop`} /></td>
                  <td className={td}><button onClick={() => setEdit({ ...p })} className="grid size-9 place-items-center rounded-full hover:bg-surface" aria-label={`Edit ${p.name}`}><Pencil size={16} /></button></td>
                </motion.tr>
              ))}
              {!list.length && <tr><td colSpan={8} className="p-8 text-center text-muted">No items match.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>

      <LabelsPanel labels={labels} setLabels={setLabels} products={products} toast={toast} />

      <Panel title={<span className="flex items-center gap-2"><Tag size={18} /> Promo codes</span>}>
        <p className="-mt-2 mb-4 text-sm text-muted">Customers type these at checkout. The discount comes off the fish total, not delivery.</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {promos.map(pr => (
            <div key={pr.code} className={cls('flex items-center gap-3 rounded-2xl border border-dashed border-royal/40 bg-ice/60 p-4', !pr.active && 'opacity-60')}>
              <div className="flex-1">
                <p className="font-mono text-lg font-extrabold tracking-wider text-royal">{pr.code}</p>
                <p className="text-sm text-muted">{pr.percent}% off orders over {lkr(pr.minOrder)}</p>
              </div>
              <Toggle on={pr.active} onChange={v => setPromos(ps => ps.map(x => x.code === pr.code ? { ...x, active: v } : x))} label={`Turn ${pr.code} on`} />
              <button onClick={() => { setPromos(ps => ps.filter(x => x.code !== pr.code)); toast(`${pr.code} deleted`) }} className="grid size-9 place-items-center rounded-full text-muted hover:bg-raised hover:text-bad" aria-label={`Delete ${pr.code}`}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={e => {
          e.preventDefault()
          const code = newPromo.code.trim().toUpperCase().replace(/\s+/g, '')
          if (!code) return
          if (promos.some(x => x.code === code)) { toast('That code already exists'); return }
          setPromos(ps => [...ps, { code, percent: Math.min(90, +newPromo.percent || 0), minOrder: +newPromo.minOrder || 0, active: true }])
          setNewPromo({ code: '', percent: 10, minOrder: 3000 }); toast(`${code} added`)
        }}>
          <Field label="New code" className="w-40"><Input value={newPromo.code} onChange={e => setNewPromo({ ...newPromo, code: e.target.value })} placeholder="AVURUDU20" /></Field>
          <Field label="Percent off" className="w-28"><Input value={newPromo.percent} inputMode="numeric" onChange={e => setNewPromo({ ...newPromo, percent: e.target.value.replace(/\D/g, '') })} /></Field>
          <Field label="Min order (Rs)" className="w-36"><Input value={newPromo.minOrder} inputMode="numeric" onChange={e => setNewPromo({ ...newPromo, minOrder: e.target.value.replace(/\D/g, '') })} /></Field>
          <Button type="submit" variant="ghost"><Plus size={18} /> Add code</Button>
        </form>
      </Panel>

      <BulkSale open={bulk} onClose={() => setBulk(false)} onApply={(c, pct) => {
        setProducts(ps => ps.map(p => c === 'all' || p.category === c ? { ...p, discount: pct } : p))
        toast(pct ? `${pct}% off ${c === 'all' ? 'everything' : CATEGORIES.find(x => x.id === c).label}` : 'Discounts cleared'); setBulk(false)
      }} />

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.isNew ? 'Add a new item' : `Edit ${edit?.name}`} wide>
        {edit && <ProductForm p={edit} set={setEdit} onSave={save} onCancel={() => setEdit(null)} onRemove={edit.isNew ? null : () => remove(edit)} />}
      </Modal>
    </>
  )
}

function BulkSale({ open, onClose, onApply }) {
  const [c, setC] = useState('prawns')
  const [pct, setPct] = useState('10')
  return (
    <Modal open={open} onClose={onClose} title="Put a category on sale">
      <form onSubmit={e => { e.preventDefault(); onApply(c, Math.min(90, +pct || 0)) }} className="space-y-4">
        <Field label="Category"><Select value={c} onChange={e => setC(e.target.value)}>{CATEGORIES.filter(x => x.id !== 'deals').map(x => <option key={x.id} value={x.id}>{x.id === 'all' ? 'Everything' : x.label}</option>)}</Select></Field>
        <Field label="Discount %" hint="Use 0 to end the sale"><Input value={pct} inputMode="numeric" onChange={e => setPct(e.target.value.replace(/\D/g, ''))} /></Field>
        <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Apply</Button></div>
      </form>
    </Modal>
  )
}

function ProductForm({ p, set, onSave, onCancel, onRemove }) {
  const { labels } = useStore()
  const f = k => e => set({ ...p, [k]: e.target.value })
  const [busy, setBusy] = useState(false)
  const pick = async e => {
    const file = e.target.files?.[0]; if (!file) return
    setBusy(true)
    try { set({ ...p, image: await readPhoto(file) }) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(p) }} className="grid gap-4 sm:grid-cols-[180px_1fr]">
      <div>
        <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-line sm:aspect-square"><ProductImage p={p} /></div>
        <label className="mt-2 flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold hover:bg-surface">
          <ImagePlus size={16} /> {busy ? 'Loading…' : 'Upload photo'}
          <input type="file" accept="image/*" className="sr-only" onChange={pick} />
        </label>
        {p.image && <button type="button" onClick={() => set({ ...p, image: undefined })} className="mt-1 w-full text-xs text-muted underline">Remove uploaded photo</button>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Local name"><Input value={p.name} onChange={f('name')} required placeholder="Paraw" /></Field>
        <Field label="English name"><Input value={p.en} onChange={f('en')} placeholder="Trevally" /></Field>
        <Field label="Category"><Select value={p.category} onChange={f('category')}>{CATEGORIES.filter(c => !['all', 'deals'].includes(c.id)).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</Select></Field>
        <Field label="Fresh or frozen"><Select value={p.state} onChange={f('state')}><option value="fresh">Fresh</option><option value="frozen">Frozen</option></Select></Field>
        <Field label="Price per kg (Rs)"><Input value={p.pricePerKg} onChange={e => set({ ...p, pricePerKg: e.target.value.replace(/\D/g, '') })} inputMode="numeric" required /></Field>
        <Field label="Discount %"><Input value={p.discount} onChange={e => set({ ...p, discount: Math.min(90, +e.target.value.replace(/\D/g, '') || 0) })} inputMode="numeric" /></Field>
        <Field label="Harbour"><Select value={p.harbour} onChange={f('harbour')}>{HARBOURS.map(h => <option key={h}>{h}</option>)}</Select></Field>
        <Field label="Stock (kg)"><Input value={p.stockKg} onChange={e => set({ ...p, stockKg: e.target.value.replace(/\D/g, '') })} inputMode="numeric" /></Field>
        {p.state !== 'frozen' && <Field label="Freshness label (green)"><Select value={p.freshLabel ?? 'Today’s catch'} onChange={e => set({ ...p, freshLabel: e.target.value })}><option value="">No label</option>{labels.fresh.map(l => <option key={l}>{l}</option>)}</Select></Field>}
        <Field label="Highlight label (yellow)"><Select value={p.badge || ''} onChange={e => set({ ...p, badge: e.target.value || undefined })}><option value="">No label</option>{labels.highlight.map(l => <option key={l}>{l}</option>)}</Select></Field>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-semibold">Cuts we offer</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CUTS).map(([k, c]) => {
              const on = p.cuts.includes(k)
              return <button type="button" key={k} aria-pressed={on} onClick={() => set({ ...p, cuts: on ? p.cuts.filter(x => x !== k) : [...p.cuts, k] })}
                className={cls('h-9 rounded-full border px-3 text-sm font-semibold transition', on ? 'border-royal bg-royal text-on-royal' : 'border-line hover:bg-surface')}>{c.label}</button>
            })}
          </div>
        </fieldset>
        <Field label="Description" className="sm:col-span-2"><textarea value={p.desc} onChange={f('desc')} rows={3} className="w-full rounded-xl border border-line bg-raised p-3 outline-none focus:border-royal focus:ring-4 focus:ring-royal/15" placeholder="How it tastes and how people cook it" /></Field>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 sm:col-span-2">
          {onRemove ? <Button type="button" variant="ghost" onClick={onRemove} className="text-bad"><Trash2 size={16} /> Remove item</Button> : <span />}
          <div className="flex gap-2"><Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button><Button type="submit">{p.isNew ? 'Add item' : 'Save'}</Button></div>
        </div>
      </div>
    </form>
  )
}

function LabelPick({ value, options, onChange, label, tone }) {
  const list = value && !options.includes(value) ? [value, ...options] : options
  return (
    <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}
      className={cls('h-9 w-36 truncate rounded-lg border px-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-royal/20', !value ? 'border-dashed border-line bg-raised text-muted' : tone === 'sun' ? 'border-sun/60 bg-sun/15' : 'border-ok/40 bg-ok/10')}>
      <option value="">No label</option>
      {list.map(o => <option key={o}>{o}</option>)}
    </select>
  )
}

// The two label lists staff pick from: green freshness labels and yellow highlight labels.
function LabelsPanel({ labels, setLabels, products, toast }) {
  const [draft, setDraft] = useState({ fresh: '', highlight: '' })
  const add = kind => {
    const v = draft[kind].trim(); if (!v) return
    if (labels[kind].some(x => x.toLowerCase() === v.toLowerCase())) { toast('That label is already on the list'); return }
    setLabels(l => ({ ...l, [kind]: [...l[kind], v] })); setDraft(d => ({ ...d, [kind]: '' })); toast(`“${v}” added`)
  }
  const remove = (kind, v) => {
    const used = products.filter(p => (kind === 'fresh' ? (p.freshLabel ?? 'Today’s catch') : p.badge) === v).length
    setLabels(l => ({ ...l, [kind]: l[kind].filter(x => x !== v) }))
    toast(used ? `“${v}” removed from the list. ${used} item${used > 1 ? 's' : ''} still show it until you change them.` : `“${v}” removed`)
  }
  const box = (kind, title, hint, chip) => (
    <div>
      <p className="font-semibold">{title}</p>
      <p className="mb-3 text-sm text-muted">{hint}</p>
      <ul className="flex flex-wrap gap-2">
        {labels[kind].map(v => {
          const n = products.filter(p => (kind === 'fresh' ? p.state !== 'frozen' && (p.freshLabel ?? 'Today’s catch') : p.badge) === v).length
          return (
            <li key={v} className={cls('inline-flex h-9 items-center gap-1.5 rounded-full pl-3 pr-1 text-sm font-semibold', chip)}>
              {v}<span className="tnum text-xs opacity-60">{n}</span>
              <button type="button" onClick={() => remove(kind, v)} className="grid size-7 place-items-center rounded-full hover:bg-black/10" aria-label={`Remove ${v}`}><X size={14} /></button>
            </li>
          )
        })}
      </ul>
      <form className="mt-3 flex gap-2" onSubmit={e => { e.preventDefault(); add(kind) }}>
        <Input value={draft[kind]} onChange={e => setDraft({ ...draft, [kind]: e.target.value })} placeholder={kind === 'fresh' ? 'Landed in Negombo today' : 'Avurudu special'} aria-label={`New ${title.toLowerCase()}`} className="h-10" />
        <Button type="submit" variant="ghost" size="sm" className="h-10 shrink-0"><Plus size={16} /> Add</Button>
      </form>
    </div>
  )
  return (
    <Panel className="mb-6" title={<span className="flex items-center gap-2"><Sparkles size={18} /> Labels on product photos</span>}>
      <p className="-mt-2 mb-5 text-sm text-muted">Pick a label for each item in the table above. Add your own here. The number shows how many items use it.</p>
      <div className="grid gap-8 lg:grid-cols-2">
        {box('fresh', 'Freshness labels', 'Green, top left of the photo. Frozen items always say Frozen.', 'bg-ok/12 text-ok ring-1 ring-ok/30')}
        {box('highlight', 'Highlight labels', 'Yellow, next to the freshness label.', 'bg-sun text-on-sun')}
      </div>
    </Panel>
  )
}
