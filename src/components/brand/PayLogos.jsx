// Small card badges for the payment methods we accept. Drawn in SVG so they stay sharp.
export function VisaLogo({ className = 'h-6' }) {
  return (
    <svg viewBox="0 0 48 30" className={className} role="img" aria-label="Visa">
      <rect x=".5" y=".5" width="47" height="29" rx="5" fill="#fff" stroke="#d9dee8" />
      <text x="24" y="20.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="13" fontWeight="900" fontStyle="italic" letterSpacing=".3" fill="#1a1f71">VISA</text>
    </svg>
  )
}

export function MastercardLogo({ className = 'h-6' }) {
  return (
    <svg viewBox="0 0 48 30" className={className} role="img" aria-label="Mastercard">
      <rect x=".5" y=".5" width="47" height="29" rx="5" fill="#fff" stroke="#d9dee8" />
      <circle cx="19.5" cy="15" r="8" fill="#eb001b" />
      <circle cx="28.5" cy="15" r="8" fill="#f79e1b" />
      <path d="M24 8.4a8 8 0 0 1 0 13.2 8 8 0 0 1 0-13.2z" fill="#ff5f00" />
    </svg>
  )
}

export function CardLogos({ className = 'h-6', gap = 'gap-1.5' }) {
  return <span className={`inline-flex items-center ${gap}`}><VisaLogo className={className} /><MastercardLogo className={className} /></span>
}
