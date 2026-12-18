import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { X, CheckCircle2, AlertTriangle } from 'lucide-react'
import { cls } from '../../lib/format.js'
import { useStore } from '../../lib/store.jsx'

export function Button({ variant = 'primary', size = 'md', className = '', children, ...p }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[.97] disabled:opacity-50 disabled:pointer-events-none select-none'
  const sizes = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5', lg: 'h-13 px-7 text-lg' }
  const variants = {
    primary: 'bg-royal text-on-royal hover:bg-royal-deep hover:text-white shadow-[0_6px_18px_-8px_var(--royal)]',
    sun: 'bg-sun text-on-sun hover:brightness-95 shadow-[0_6px_18px_-8px_var(--sun)]',
    ghost: 'text-ink hover:bg-surface',
    outline: 'border border-line text-ink hover:border-royal hover:text-royal bg-raised',
    danger: 'bg-bad text-white hover:brightness-110',
  }
  return <button className={cls(base, sizes[size], variants[variant], className)} {...p}>{children}</button>
}

export function Badge({ tone = 'neutral', children, className = '' }) {
  const tones = {
    neutral: 'bg-surface text-muted border border-line',
    royal: 'bg-ice text-royal',
    sun: 'bg-sun text-on-sun',
    ok: 'bg-ok/12 text-ok',
    warn: 'bg-warn/12 text-warn',
    bad: 'bg-bad/12 text-bad',
    frozen: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
  }
  return <span className={cls('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', tones[tone], className)}>{children}</span>
}

export const STATUS_TONE = { Pending: 'warn', Confirmed: 'royal', Assigned: 'royal', 'Out for Delivery': 'sun', Delivered: 'ok', Cancelled: 'bad' }
export const StatusBadge = ({ status }) => <Badge tone={STATUS_TONE[status]}>{status}</Badge>

export function Field({ label, hint, error, children, className = '' }) {
  return (
    <label className={cls('block', className)}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-sm text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-sm text-bad">{error}</span>}
    </label>
  )
}

export const inputCls = 'w-full h-12 rounded-xl border border-line bg-raised px-4 text-ink placeholder:text-muted/70 outline-none transition focus:border-royal focus:ring-4 focus:ring-royal/15'

export function Input(p) { return <input {...p} className={cls(inputCls, p.className)} /> }
export function Select({ children, ...p }) { return <select {...p} className={cls(inputCls, 'appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10', p.className)} style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 8%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 stroke=%27%23888%27 stroke-width=%272%27 fill=%27none%27/%3E%3C/svg%3E")' }}>{children}</select> }

export function Modal({ open, onClose, title, children, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const on = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', on)
    setTimeout(() => ref.current?.querySelector('input,select,button:not([data-close])')?.focus(), 50)
    return () => { window.removeEventListener('keydown', on); prev?.focus?.() }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#0a1028]/55 backdrop-blur-sm" onClick={onClose} />
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title}
            className={cls('relative w-full max-h-[92vh] overflow-auto rounded-t-3xl sm:rounded-3xl bg-raised p-6 shadow-2xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}
            initial={{ y: 40, opacity: 0, scale: .98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0, scale: .98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-2xl font-bold">{title}</h2>
              <button data-close onClick={onClose} className="-m-2 grid size-11 place-items-center rounded-full hover:bg-surface" aria-label="Close"><X size={20} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toasts() {
  const { toasts } = useStore()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] md:bottom-4 flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id} layout initial={{ y: 24, opacity: 0, scale: .95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 12, opacity: 0, scale: .95 }}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-bg shadow-xl">
            {t.kind === 'warn' ? <AlertTriangle size={18} className="shrink-0 text-sun" /> : <CheckCircle2 size={18} className="shrink-0 text-sun" />}
            <span className="text-sm font-medium">{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function Segmented({ options, value, onChange, id, className = '' }) {
  return (
    <div className={cls('inline-flex flex-wrap gap-1 rounded-2xl bg-surface p-1', className)} role="radiogroup">
      {options.map(o => {
        const on = o.value === value
        return (
          <button key={o.value} role="radio" aria-checked={on} onClick={() => onChange(o.value)} disabled={o.disabled}
            className={cls('relative min-h-11 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-40', on ? 'text-on-royal' : 'text-muted hover:text-ink')}>
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-xl bg-royal" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Card({ className = '', children, ...p }) {
  return <div className={cls('rounded-3xl border border-line bg-raised', className)} {...p}>{children}</div>
}
