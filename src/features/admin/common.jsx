import { motion } from 'framer-motion'
import { cls } from '../../lib/format.js'

export function PageHead({ title, sub, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export function Kpi({ label, value, sub, icon: Icon, accent, i = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }}
      className={cls('rounded-3xl p-5', accent ? 'bg-royal text-on-royal' : 'border border-line bg-raised')}>
      <div className="flex items-center justify-between">
        <p className={cls('text-sm font-semibold', accent ? 'opacity-85' : 'text-muted')}>{label}</p>
        {Icon && <span className={cls('grid size-9 place-items-center rounded-xl', accent ? 'bg-sun text-on-sun' : 'bg-ice text-royal')}><Icon size={17} /></span>}
      </div>
      <p className="tnum mt-2 text-3xl font-extrabold">{value}</p>
      {sub && <p className={cls('mt-1 text-sm', accent ? 'opacity-85' : 'text-muted')}>{sub}</p>}
    </motion.div>
  )
}

export function Panel({ title, action, children, className = '' }) {
  return (
    <section className={cls('rounded-3xl border border-line bg-raised p-5', className)}>
      {(title || action) && <div className="mb-4 flex items-center justify-between gap-2"><h2 className="font-sans text-lg font-bold">{title}</h2>{action}</div>}
      {children}
    </section>
  )
}

export const th = 'px-3 py-3 text-left text-xs font-bold text-muted whitespace-nowrap'
export const td = 'px-3 py-3 align-middle whitespace-nowrap'
