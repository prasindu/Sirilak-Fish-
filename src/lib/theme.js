import { flushSync } from 'react-dom'

// Light/dark switch used everywhere. Where the browser supports it, the new
// theme grows as a circle from the button; otherwise colours fade across.
export function switchTheme(e, next, setSkinPref) {
  const root = document.documentElement
  const apply = () => { root.dataset.skin = next; flushSync(() => setSkinPref(next)) }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || calm) {
    root.classList.add('land-switching')
    apply()
    setTimeout(() => root.classList.remove('land-switching'), 700)
    return
  }
  const r = e.currentTarget.getBoundingClientRect()
  const x = r.left + r.width / 2, y = r.top + r.height / 2
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  document.startViewTransition(apply).ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })
  })
}
