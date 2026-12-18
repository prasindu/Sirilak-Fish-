import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageSquareText, ArrowLeft, Loader2 } from 'lucide-react'
import { prettyPhone } from '../../data/accounts.js'
import { cls } from '../../lib/format.js'

const LEN = 6
const newCode = () => String(Math.floor(100000 + Math.random() * 900000))

// Demo stand-in for the SMS: it slides in at the top like a phone notification.
function SmsBanner({ code, phone, show, onClose }) {
  useEffect(() => { if (!show) return; const t = setTimeout(onClose, 9000); return () => clearTimeout(t) }, [show, code, onClose])
  return createPortal(
    <AnimatePresence>
      {show && (
        <motion.div role="status" initial={{ y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -120, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="fixed inset-x-3 top-3 z-[100] mx-auto max-w-sm cursor-pointer rounded-2xl bg-[#1b1f33]/95 p-3.5 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur" onClick={onClose}>
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#2e9e6b]"><MessageSquareText size={18} /></span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="flex justify-between gap-2 font-semibold"><span>SIRILAK</span><span className="font-normal text-white/50">now</span></p>
              <p className="mt-0.5 text-white/85">Your Sirilak code is <b className="tnum tracking-wider text-[#f2d022]">{code}</b>. It expires in 5 minutes. Do not share it.</p>
              <p className="mt-1 text-[11px] text-white/45">Demo SMS to {prettyPhone(phone)}. No real SMS is sent.</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export function OtpBoxes({ value, onChange, error, disabled }) {
  const refs = useRef([])
  const put = (i, raw) => {
    const d = raw.replace(/\D/g, '')
    if (d.length > 1) { // pasted the whole code
      const next = d.slice(0, LEN); onChange(next); refs.current[Math.min(next.length, LEN - 1)]?.focus(); return
    }
    const arr = value.padEnd(LEN, ' ').split(''); arr[i] = d || ' '
    onChange(arr.join('').trimEnd().replace(/ /g, ''))
    if (d && i < LEN - 1) refs.current[i + 1]?.focus()
  }
  useEffect(() => { refs.current[0]?.focus() }, [])
  return (
    <div className="flex justify-between gap-2" role="group" aria-label="6 digit code">
      {Array.from({ length: LEN }, (_, i) => (
        <input key={i} ref={el => (refs.current[i] = el)} value={value[i] || ''} disabled={disabled}
          inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={LEN} aria-label={`Digit ${i + 1}`}
          onChange={e => put(i, e.target.value)} onFocus={e => e.target.select()}
          onKeyDown={e => { if (e.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus(); if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus(); if (e.key === 'ArrowRight' && i < LEN - 1) refs.current[i + 1]?.focus() }}
          className={cls('tnum h-14 w-full min-w-0 rounded-xl border bg-raised text-center text-2xl font-bold outline-none transition focus:ring-4 sm:h-16',
            error ? 'border-bad focus:ring-bad/15' : value[i] ? 'border-royal focus:ring-royal/15' : 'border-line focus:border-royal focus:ring-royal/15')} />
      ))}
    </div>
  )
}

// Send a code to a phone, then check it. Calls onVerified when the right code is entered.
export function OtpStep({ phone, title = 'Verify your mobile number', onVerified, onBack, backLabel = 'Change number' }) {
  const [code, setCode] = useState(newCode)
  const [typed, setTyped] = useState('')
  const [wait, setWait] = useState(30)
  const [sms, setSms] = useState(false)
  const [state, setState] = useState('idle') // idle | checking | bad
  useEffect(() => { const t = setTimeout(() => setSms(true), 700); return () => clearTimeout(t) }, [code])
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(w => w - 1), 1000); return () => clearTimeout(t) }, [wait])
  useEffect(() => {
    if (typed.length !== LEN) return
    setState('checking')
    const t = setTimeout(() => { if (typed === code) onVerified(); else setState('bad') }, 650)
    return () => clearTimeout(t)
  }, [typed]) // eslint-disable-line react-hooks/exhaustive-deps
  const resend = () => { setCode(newCode()); setTyped(''); setState('idle'); setWait(30); setSms(false) }

  return (
    <div>
      <SmsBanner code={code} phone={phone} show={sms} onClose={() => setSms(false)} />
      {title && <h1 className="text-3xl font-extrabold">{title}</h1>}
      <p className={title ? "mt-2 text-muted" : "text-muted"}>We sent a 6 digit code by SMS to <span className="font-semibold text-ink">{prettyPhone(phone)}</span>.</p>
      <div className="mt-7"><OtpBoxes value={typed} onChange={v => { setTyped(v); if (state === 'bad') setState('idle') }} error={state === 'bad'} disabled={state === 'checking'} /></div>
      <div className="mt-3 min-h-6 text-sm" aria-live="polite">
        {state === 'checking' && <span className="inline-flex items-center gap-2 text-muted"><Loader2 size={15} className="animate-spin" /> Checking the code</span>}
        {state === 'bad' && <span className="text-bad">That code is not right. Check the SMS and try again.</span>}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        {onBack ? <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 font-semibold text-muted hover:text-ink"><ArrowLeft size={16} /> {backLabel}</button> : <span />}
        {wait > 0
          ? <span className="tnum text-muted">Resend code in 0:{String(wait).padStart(2, '0')}</span>
          : <button type="button" onClick={resend} className="font-semibold text-royal hover:underline">Resend code</button>}
      </div>
    </div>
  )
}
