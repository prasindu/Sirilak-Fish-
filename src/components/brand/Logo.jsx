import mark from '../../assets/logo-mark.svg'
import markWhite from '../../assets/logo-mark-white.svg'
import seafood from '../../assets/logo-seafood.svg'
import seafoodWhite from '../../assets/logo-seafood-white.svg'
import { cls } from '../../lib/format.js'

// Vector logo traced from the Sirilak artwork, so it stays sharp at any size.
// size: 'sm' for headers, 'lg' for footer and sign-in. stacked puts Sea Food under the mark.
export default function Logo({ white = false, stacked = false, className = '', markClass = '', seaClass = '' }) {
  return (
    <span className={cls('inline-flex', stacked ? 'flex-col items-center gap-2' : 'items-center gap-3', className)}>
      <img src={white ? markWhite : mark} alt="Sirilak" className={cls('w-auto', markClass || (stacked ? 'h-24' : 'h-10'))} draggable="false" />
      {!stacked && <span className={cls('h-8 w-px', white ? 'bg-white/40' : 'bg-line')} aria-hidden="true" />}
      <img src={white ? seafoodWhite : seafood} alt="Sea Food" className={cls('w-auto', seaClass || (stacked ? 'h-7' : 'h-5'))} draggable="false" />
    </span>
  )
}
