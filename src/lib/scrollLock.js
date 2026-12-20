// Full-screen overlays (front door, website) stop the page behind them from scrolling.
// A counter, so two overlays that overlap while one fades out can't leave the page stuck.
let locks = 0
export function lockScroll() {
  locks++
  document.documentElement.style.overflow = 'hidden'
  return () => {
    locks = Math.max(0, locks - 1)
    if (!locks) document.documentElement.style.overflow = ''
  }
}
