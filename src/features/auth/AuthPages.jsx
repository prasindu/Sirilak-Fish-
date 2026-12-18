import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, ArrowLeft, Check, Loader2, ShieldCheck, Truck, Scissors } from 'lucide-react'
import Logo from '../../components/brand/Logo.jsx'
import { PHOTOS } from '../../components/product/ProductImage.jsx'
import { Field, Input, Button } from '../../components/ui/UI.jsx'
import { useStore } from '../../lib/store.jsx'
import { go } from '../../app/router.js'
import { phoneOk } from '../../data/accounts.js'
import { cls } from '../../lib/format.js'
import { OtpStep } from './Otp.jsx'

const ease = [0.22, 1, 0.36, 1]
const SeaParticles = lazy(() => import('../../components/three/SeaParticles.jsx'))
const SeaWave = lazy(() => import('../../components/three/SeaWave.jsx'))
const NEXT_LABEL = { checkout: 'Sign in to check out', account: 'Sign in to your account' }

// A card floating on the night sea: the yellow brand side with today's fish, and the form with tabs to switch.
// Layout uses plain CSS classes (auth-*) from index.css, so it holds even before Tailwind picks up new files.
function AuthShell({ children, side, mode, next }) {
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const q = next ? '~' + next : ''
  // the card animates in once; switching tabs swaps only the form
  const [first] = useState(() => { const f = !window.__sirilakAuth; window.__sirilakAuth = true; return f })
  return (
    <div className="auth-page land text-ink">
      {!calm && <Suspense fallback={null}><SeaParticles count={50} className="pointer-events-none" /></Suspense>}
      {!calm && <Suspense fallback={null}><SeaWave color="#f2d022" opacity={.5} className="pointer-events-none top-auto h-[45%] [mask-image:linear-gradient(180deg,transparent,#000_45%)]" /></Suspense>}
      <header className="auth-top">
        <a href="#start" aria-label="Sirilak start page"><Logo white markClass="h-9" seaClass="h-4" /></a>
        <a href="#" onClick={e => { e.preventDefault(); go('') }} className="inline-flex h-10 whitespace-nowrap items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white/80 ring-1 ring-white/25 hover:bg-white hover:text-[#0d1840]"><ArrowLeft size={16} /> <span className="auth-back-long">Back to the shop</span><span className="auth-back-short">Shop</span></a>
      </header>
      <motion.div className="auth-card" initial={first ? { opacity: 0, y: 30, scale: .98 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .7, ease }}>
        <aside className="auth-art">
          <p className="text-sm font-bold text-[#344a92]">Sirilak Sea Food</p>
          <div className="mt-2">{side}</div>
          <div className="auth-fan" aria-hidden="true">
            {['balaya', 'thalapath', 'kiri-isso'].map((id, i) => PHOTOS[id] && (
              <motion.img key={id} src={PHOTOS[id]} alt="" initial={first ? { opacity: 0, y: 30, rotate: 0 } : false} animate={{ opacity: 1, y: 0, rotate: [-9, 2, 11][i] }} transition={{ delay: .3 + i * .1, duration: .8, ease }}
                style={{ left: `${[2, 30, 58][i]}%`, zIndex: i === 1 ? 2 : 1 }} />
            ))}
          </div>
          <ul className="auth-perks">
            {[[ShieldCheck, 'Number confirmed with a one-time code'], [Scissors, 'Cleaned and cut the way you like'], [Truck, 'Same-day delivery around Colombo']].map(([I, t]) => (
              <li key={t}><I size={17} /> {t}</li>
            ))}
          </ul>
        </aside>
        <main className="auth-form">
          <nav className="auth-tabs" aria-label="Sign in or create an account">
            {[['login', 'Sign in'], ['signup', 'Create account']].map(([m, l]) => (
              <a key={m} href={`#${m}${q}`} aria-current={mode === m ? 'page' : undefined} className={mode === m ? 'on' : ''}>
                {mode === m && <motion.span layoutId="auth-tab" className="pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="relative">{l}</span>
              </a>
            ))}
          </nav>
          <div className="auth-inner">{children}</div>
        </main>
      </motion.div>
    </div>
  )
}

function PasswordInput({ value, onChange, autoComplete = 'current-password', error, ...p }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} aria-invalid={!!error} className="pr-12" {...p} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink">
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
}

const pwRules = pw => [['8 or more characters', pw.length >= 8], ['A number', /\d/.test(pw)], ['A capital letter', /[A-Z]/.test(pw)]]
const Fade = ({ k, children }) => <motion.div key={k} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: .3, ease }}>{children}</motion.div>
const after = (next, kind) => kind === 'staff' ? go('admin') : kind === 'rider' ? go('rider') : go(next || '')

export function Login({ next }) {
  const { signIn, toast } = useStore()
  const [login, setLogin] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)
  const submit = e => {
    e.preventDefault()
    if (!login.trim() || !pw) return setErr('Enter your email or mobile number and your password.')
    setBusy(true); setErr('')
    setTimeout(() => {
      const r = signIn(login, pw)
      setBusy(false)
      if (r.error) return setErr(r.error)
      toast(`Welcome back, ${r.user.name.split(' ')[0]}`)
      after(next, r.kind)
    }, 600)
  }
  return (
    <AuthShell mode="login" next={next} side={<><h2 className="auth-title">Good to see you again.</h2><p className="auth-sub">Sign in to order, track your deliveries and reorder your favourites.</p></>}>
      <AnimatePresence mode="wait">
        {forgot ? <Fade k="f"><Forgot onDone={() => setForgot(false)} /></Fade> : (
          <Fade k="l">
            <h1 className="text-3xl font-extrabold">{NEXT_LABEL[next] || 'Welcome back'}</h1>
            <p className="mt-1.5 text-muted">For customers, staff and riders.</p>
            <form onSubmit={submit} noValidate className="mt-7 space-y-5">
              <Field label="Email or mobile number"><Input value={login} onChange={e => { setLogin(e.target.value); setErr('') }} autoComplete="username" placeholder="you@example.com or 077 123 4567" aria-invalid={!!err} /></Field>
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label htmlFor="pw" className="text-sm font-semibold">Password</label>
                  <button type="button" onClick={() => setForgot(true)} className="text-sm font-semibold text-royal hover:underline">Forgot password?</button>
                </div>
                <PasswordInput id="pw" value={pw} onChange={e => { setPw(e.target.value); setErr('') }} error={err} />
              </div>
              {err && <p role="alert" className="rounded-xl bg-bad/10 px-4 py-3 text-sm font-semibold text-bad">{err}</p>}
              <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? <Loader2 size={20} className="animate-spin" /> : 'Sign in'}</Button>
            </form>
          </Fade>
        )}
      </AnimatePresence>
    </AuthShell>
  )
}

// Forgot password: confirm the mobile number with a code, then choose a new password.
function Forgot({ onDone }) {
  const { findAccount, toast, resetPassword } = useStore()
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const acc = findAccount({ phone })
  if (step === 'otp') return <OtpStep phone={phone} title="Reset your password" onBack={() => setStep('phone')} onVerified={() => setStep('new')} />
  if (step === 'new') return (
    <form onSubmit={e => { e.preventDefault(); if (pwRules(pw).some(r => !r[1])) return setErr('Use 8 or more characters with a number and a capital letter.'); resetPassword(phone, pw); toast('Password changed. Sign in with your new password.'); onDone() }}>
      <h1 className="text-3xl font-extrabold">Choose a new password</h1>
      <div className="mt-7"><Field label="New password" error={err}><PasswordInput value={pw} onChange={e => { setPw(e.target.value); setErr('') }} autoComplete="new-password" /></Field></div>
      <Button type="submit" size="lg" className="mt-6 w-full">Save new password</Button>
    </form>
  )
  return (
    <form onSubmit={e => { e.preventDefault(); if (!phoneOk(phone)) return setErr('Enter a mobile number like 077 123 4567.'); if (!acc) return setErr('No customer account uses this number. Staff, please ask your admin.'); setStep('otp') }}>
      <button type="button" onClick={onDone} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={16} /> Back to sign in</button>
      <h1 className="text-3xl font-extrabold">Forgot your password?</h1>
      <p className="mt-2 text-muted">Enter the mobile number on your account. We’ll send a code to reset it.</p>
      <div className="mt-7"><Field label="Mobile number" error={err}><Input value={phone} onChange={e => { setPhone(e.target.value); setErr('') }} type="tel" inputMode="tel" autoComplete="tel" placeholder="077 123 4567" /></Field></div>
      <Button type="submit" size="lg" className="mt-6 w-full">Send code</Button>
    </form>
  )
}

export function Signup({ next }) {
  const { signUp, findAccount, toast } = useStore()
  const [f, setF] = useState({ name: '', phone: '', email: '', password: '' })
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState('form')
  const set = k => e => { setF(s => ({ ...s, [k]: e.target.value })); setErrors(x => ({ ...x, [k]: null })) }
  const submit = e => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Enter your full name.'
    if (!phoneOk(f.phone)) x.phone = 'Enter a mobile number like 077 123 4567.'
    else if (findAccount({ phone: f.phone })) x.phone = 'This number already has an account. Sign in instead.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter an email like you@example.com.'
    else if (findAccount({ email: f.email })) x.email = 'This email already has an account. Sign in instead.'
    if (pwRules(f.password).some(r => !r[1])) x.password = 'Your password needs all three things below.'
    if (!agree) x.agree = 'Please agree to the terms to continue.'
    setErrors(x)
    if (!Object.keys(x).length) setStep('otp')
  }
  const done = () => {
    const a = signUp({ name: f.name.trim(), phone: f.phone, email: f.email, password: f.password, address: '', area: null })
    setStep('done')
    setTimeout(() => { toast(`Welcome to Sirilak, ${a.name.split(' ')[0]}`); go(next || '') }, 1400)
  }
  return (
    <AuthShell mode="signup" next={next} side={<><h2 className="auth-title">Fresh fish, one tap away.</h2><p className="auth-sub">Create an account to check out faster and follow every order to your door.</p></>}>
      <AnimatePresence mode="wait">
        {step === 'otp' ? <Fade k="o"><OtpStep phone={f.phone} onBack={() => setStep('form')} onVerified={done} /></Fade>
          : step === 'done' ? (
            <Fade k="d">
              <div className="text-center">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 16 }} className="mx-auto grid size-20 place-items-center rounded-full bg-ok text-white"><Check size={40} strokeWidth={3} /></motion.span>
                <h1 className="mt-6 text-3xl font-extrabold">Your account is ready</h1>
                <p className="mt-2 text-muted">Number confirmed. Taking you {next === 'checkout' ? 'to checkout' : 'to the shop'}.</p>
              </div>
            </Fade>
          ) : (
            <Fade k="s">
              <h1 className="text-3xl font-extrabold">Create your account</h1>
              <p className="mt-1.5 text-muted">It takes a minute. We confirm your mobile number with a code.</p>
              <form onSubmit={submit} noValidate className="mt-7 space-y-4">
                <Field label="Full name" error={errors.name}><Input value={f.name} onChange={set('name')} autoComplete="name" placeholder="Amaya Perera" aria-invalid={!!errors.name} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Mobile number" error={errors.phone}><Input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="077 123 4567" aria-invalid={!!errors.phone} /></Field>
                  <Field label="Email" error={errors.email}><Input value={f.email} onChange={set('email')} type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} /></Field>
                </div>
                <Field label="Password" error={errors.password}>
                  <PasswordInput value={f.password} onChange={set('password')} autoComplete="new-password" error={errors.password} />
                </Field>
                <ul className="-mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {pwRules(f.password).map(([t, ok]) => <li key={t} className={cls('inline-flex items-center gap-1.5 transition-colors', ok ? 'text-ok' : 'text-muted')}><Check size={14} className={ok ? '' : 'opacity-30'} /> {t}</li>)}
                </ul>
                <label className="flex cursor-pointer items-start gap-3 pt-1 text-sm">
                  <input type="checkbox" checked={agree} onChange={e => { setAgree(e.target.checked); setErrors(x => ({ ...x, agree: null })) }} className="mt-0.5 size-5 shrink-0 accent-[var(--royal)]" />
                  <span>I agree to the <a href="#privacy" className="font-semibold text-royal underline underline-offset-2">terms and privacy policy</a>.{errors.agree && <span className="mt-1 block text-bad">{errors.agree}</span>}</span>
                </label>
                <Button type="submit" size="lg" className="w-full">Continue</Button>
              </form>
            </Fade>
          )}
      </AnimatePresence>
    </AuthShell>
  )
}

