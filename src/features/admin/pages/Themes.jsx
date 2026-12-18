import { motion } from 'framer-motion'
import { ThumbsUp, ThumbsDown, RotateCcw, Check, AlertTriangle } from 'lucide-react'
import { useStore, contrast } from '../../../lib/store.jsx'
import { cls } from '../../../lib/format.js'
import { Button, Segmented } from '../../../components/ui/UI.jsx'
import { PageHead, Panel } from '../common.jsx'

const DEFAULTS = { royal: '#344a92', sun: '#f2d022' }

export default function Themes() {
  const { themeCfg, setThemeCfg, themeVotes, toast } = useStore()
  const set = p => setThemeCfg(c => ({ ...c, ...p }))
  const cWhite = contrast(themeCfg.royal, '#ffffff')
  const cSun = contrast(themeCfg.sun, '#1b1f33')
  const total = themeVotes.up + themeVotes.down
  const pct = total ? Math.round(themeVotes.up / total * 100) : 0

  return (
    <>
      <PageHead title="Themes" sub="Customers switch between light and dark with one button. This sets the default and the brand colours." />
      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Default for new visitors">
          <Segmented id="def" value={themeCfg.default} onChange={v => { set({ default: v }); toast('Default theme saved') }}
            options={[{ value: 'auto', label: 'Auto' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
          <p className="mt-3 text-sm text-muted">Auto follows each visitor’s phone or computer setting. A customer’s own choice always wins and is saved with their profile.</p>
        </Panel>
        <Panel title="Customer feedback on the look">
          <div className="flex items-center gap-6">
            <div className="tnum text-5xl font-extrabold">{pct}%</div>
            <div className="flex-1">
              <p className="text-sm text-muted">like the current look, from {total} ratings</p>
              <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full bg-ok" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: .8 }} />
              </div>
              <p className="mt-2 flex gap-4 text-sm"><span className="flex items-center gap-1"><ThumbsUp size={14} className="text-ok" /> {themeVotes.up}</span><span className="flex items-center gap-1"><ThumbsDown size={14} className="text-bad" /> {themeVotes.down}</span></p>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Sirilak brand colours" className="mt-4">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-5">
            <ColorRow label="Primary, royal blue" value={themeCfg.royal} onChange={v => set({ royal: v })} ratio={cWhite} against="white text" />
            <ColorRow label="Accent, sun yellow" value={themeCfg.sun} onChange={v => set({ sun: v })} ratio={cSun} against="dark text" />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => { set(DEFAULTS); toast('Brand colours reset to the logo colours') }}><RotateCcw size={16} /> Reset to logo colours</Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl border border-line">
            <div className="flex items-center justify-between px-5 py-4" style={{ background: themeCfg.royal, color: '#fff' }}>
              <span className="font-display text-2xl font-extrabold">Sirilak</span>
              <span className="rounded-full px-3 py-1 text-sm font-bold" style={{ background: themeCfg.sun, color: '#1b1f33' }}>Cart 2</span>
            </div>
            <div className="space-y-3 bg-[#eef1fa] p-5 text-[#111939]">
              <p className="font-display text-xl font-bold">Live preview</p>
              <p className="text-sm">Buttons, badges and the header use these colours in the brand theme.</p>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: themeCfg.royal }}>Add to cart</span>
                <span className="rounded-full px-4 py-2 text-sm font-semibold" style={{ background: themeCfg.sun, color: '#1b1f33' }}>Buy now</span>
                <span className="rounded-full px-3 py-2 text-xs font-semibold" style={{ background: themeCfg.sun, color: '#1b1f33' }}>Today’s pick</span>
              </div>
            </div>
          </div>
        </div>
      </Panel>
    </>
  )
}

function ColorRow({ label, value, onChange, ratio, against }) {
  const ok = ratio >= 4.5
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{label}</p>
      <div className="flex items-center gap-3">
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="h-12 w-16 cursor-pointer rounded-xl border border-line bg-raised p-1" aria-label={label} />
        <code className="tnum rounded-lg bg-surface px-2 py-1 text-sm">{value}</code>
        <span className={cls('ml-auto inline-flex items-center gap-1 text-sm font-semibold', ok ? 'text-ok' : 'text-warn')}>
          {ok ? <Check size={15} /> : <AlertTriangle size={15} />} {ratio.toFixed(1)}:1 with {against}
        </span>
      </div>
      {!ok && <p className="mt-1 text-xs text-warn">Below 4.5:1, text may be hard to read. Pick a {against === 'white text' ? 'darker' : 'lighter'} shade.</p>}
    </div>
  )
}
