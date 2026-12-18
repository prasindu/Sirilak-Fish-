// Hand-drawn style SVG illustrations, so the demo needs no photos.
// Replace with real product photos once the shop has them.

export default function FishArt({ kind = 'tuna', hue = ['#344a92', '#cbd5f5'], className = '', title }) {
  const [a, b] = hue
  return (
    <svg viewBox="0 0 240 160" className={className} role="img" aria-label={title || kind}>
      <defs>
        <linearGradient id={`g-${kind}-${a}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      {SHAPES[kind]?.(`url(#g-${kind}-${a})`, a, b) ?? SHAPES.tuna(`url(#g-${kind}-${a})`, a, b)}
    </svg>
  )
}

const eye = (x, y, r = 5) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#fff" />
    <circle cx={x + 0.8} cy={y} r={r * 0.55} fill="#111" />
    <circle cx={x + 1.8} cy={y - 1.5} r={r * 0.18} fill="#fff" />
  </g>
)

const SHAPES = {
  tuna: (fill, a) => (
    <g>
      <path d="M196 80 L232 42 L222 80 L232 118 Z" fill={a} />
      <path d="M60 52 L92 28 L104 50 Z M120 112 L136 132 L146 110 Z" fill={a} opacity=".85" />
      <path d="M14 82 C40 38 120 30 200 80 C120 128 40 122 14 82 Z" fill={fill} />
      <path d="M40 84 C90 96 150 92 196 80" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      <path d="M150 62 l8 6 m2 -10 l8 6 m2 -9 l8 6" stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
      <path d="M58 64 C66 76 66 92 58 102" stroke={a} strokeWidth="3" fill="none" opacity=".6" />
      {eye(40, 74, 6)}
    </g>
  ),
  shark: (fill, a) => (
    <g>
      <path d="M200 78 L236 30 L226 80 L232 116 Z" fill={a} />
      <path d="M96 52 L120 8 L136 54 Z" fill={a} />
      <path d="M80 98 L64 132 L104 104 Z M150 96 L160 116 L168 94 Z" fill={a} opacity=".85" />
      <path d="M6 84 C30 50 120 44 206 78 C130 112 40 112 6 84 Z" fill={fill} />
      <path d="M8 86 C30 94 60 98 90 96" stroke="#fff" strokeOpacity=".65" strokeWidth="3" fill="none" />
      {[0, 1, 2, 3].map(i => <path key={i} d={`M${56 + i * 6} 70 q-3 8 0 16`} stroke={a} strokeWidth="2" fill="none" opacity=".7" />)}
      {eye(30, 74, 4)}
    </g>
  ),
  long: (fill, a) => (
    <g>
      <path d="M206 80 L236 52 L228 80 L236 108 Z" fill={a} />
      <path d="M8 80 C40 54 130 50 210 80 C130 110 40 106 8 80 Z" fill={fill} />
      <path d="M90 58 L120 40 L130 58 Z M120 102 L140 120 L146 100 Z" fill={a} opacity=".85" />
      {[...Array(9)].map((_, i) => <circle key={i} cx={70 + i * 14} cy={72 + (i % 2) * 6} r="3" fill={a} opacity=".55" />)}
      <path d="M30 84 C100 92 160 88 206 80" stroke="#fff" strokeOpacity=".55" strokeWidth="2" fill="none" />
      {eye(30, 76, 5)}
    </g>
  ),
  bill: (fill, a) => (
    <g>
      <path d="M204 82 L236 50 L226 82 L236 114 Z" fill={a} />
      <path d="M60 62 C80 10 150 14 170 66 Z" fill={a} opacity=".8" />
      <path d="M4 78 L40 76 L40 84 Z" fill={a} />
      <path d="M36 80 C60 56 140 52 208 82 C140 112 60 106 36 80 Z" fill={fill} />
      <path d="M56 84 C110 94 170 90 206 82" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      {[...Array(5)].map((_, i) => <path key={i} d={`M${90 + i * 18} 66 v22`} stroke="#fff" strokeOpacity=".35" strokeWidth="3" />)}
      {eye(54, 76, 5)}
    </g>
  ),
  deep: (fill, a) => (
    <g>
      <path d="M186 80 L228 40 L218 80 L228 120 Z" fill={a} />
      <path d="M80 34 L130 20 L150 40 Z M90 126 L130 140 L150 120 Z" fill={a} opacity=".85" />
      <path d="M22 84 C40 20 150 20 192 80 C150 140 40 140 22 84 Z" fill={fill} />
      <path d="M60 60 C64 80 64 96 58 112" stroke={a} strokeWidth="3" fill="none" opacity=".55" />
      <path d="M70 92 C110 100 160 94 190 80" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      {eye(44, 70, 7)}
    </g>
  ),
  small: (fill, a) => (
    <g>
      {[[0, 0], [24, 44], [-8, 82]].map(([dx, dy], i) => (
        <g key={i} transform={`translate(${20 + dx} ${dy - 10}) scale(.62)`}>
          <path d="M196 80 L236 50 L228 80 L236 110 Z" fill={a} />
          <path d="M10 80 C40 48 130 46 200 80 C130 114 40 112 10 80 Z" fill={fill} />
          <path d="M30 82 C100 92 160 88 198 80" stroke="#fff" strokeOpacity=".6" strokeWidth="3" fill="none" />
          {eye(34, 76, 7)}
        </g>
      ))}
    </g>
  ),
  fillet: (fill, a) => (
    <g>
      <rect x="26" y="40" width="190" height="92" rx="16" fill="#fff" opacity=".55" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${40 + i * 58} ${52 + (i % 2) * 6})`}>
          <path d="M0 10 C10 -4 40 -4 50 8 C54 34 50 58 40 66 C24 72 6 66 2 52 C-2 38 -2 22 0 10 Z" fill={fill} />
          {[14, 26, 38, 50].map(y => <path key={y} d={`M6 ${y} C20 ${y - 6} 34 ${y - 6} 46 ${y}`} stroke="#fff" strokeOpacity=".55" strokeWidth="2" fill="none" />)}
        </g>
      ))}
      <path d="M26 112 h190" stroke={a} strokeOpacity=".3" strokeWidth="2" strokeDasharray="4 6" />
    </g>
  ),
  prawn: (fill, a) => (
    <g>
      <path d="M58 40 C30 20 18 6 10 4 M66 36 C50 10 40 2 30 0" stroke={a} strokeWidth="2" fill="none" />
      <path d="M190 110 L222 96 L214 122 L228 140 L196 130 Z" fill={a} />
      <path d="M60 38 C100 18 170 30 190 70 C204 98 196 118 186 124 C176 104 160 86 132 78 C108 72 82 76 66 66 C56 60 54 46 60 38 Z" fill={fill} />
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${100 + i * 18} ${32 + i * 4} C${104 + i * 18} ${50 + i * 6} ${100 + i * 18} ${64 + i * 6} ${94 + i * 18} ${74 + i * 5}`} stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" fill="none" />)}
      {[0, 1, 2, 3, 4].map(i => <path key={`l${i}`} d={`M${96 + i * 16} ${78 + i * 3} l-6 18`} stroke={a} strokeWidth="2.5" strokeLinecap="round" />)}
      {eye(72, 48, 4.5)}
    </g>
  ),
  crab: (fill, a) => (
    <g>
      {[-1, 1].map(s => (
        <g key={s}>
          {[0, 1, 2].map(i => <path key={i} d={`M${120 + s * 50} ${92 + i * 10} q${s * 30} ${6 + i * 6} ${s * 44} ${26 + i * 8}`} stroke={a} strokeWidth="7" strokeLinecap="round" fill="none" />)}
          <path d={`M${120 + s * 40} 66 q${s * 24} -24 ${s * 44} -38`} stroke={a} strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d={`M${120 + s * 84} 28 c${s * 18} -12 ${s * 28} 4 ${s * 22} 16 c${s * -8} 2 ${s * -12} -2 ${s * -16} -6 c${s * 2} 10 ${s * -6} 18 ${s * -18} 12 Z`} fill={a} />
        </g>
      ))}
      <path d="M52 92 C52 52 188 52 188 92 C188 122 52 122 52 92 Z" fill={fill} />
      <path d="M80 80 C100 72 140 72 160 80" stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" />
      {eye(106, 64, 5)}{eye(134, 64, 5)}
    </g>
  ),
  squid: (fill, a) => (
    <g>
      <path d="M40 80 L8 56 L14 80 L8 104 Z" fill={a} opacity=".8" />
      {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M170 ${66 + i * 6} C200 ${56 + i * 10} 214 ${60 + i * 12} 234 ${50 + i * 14}`} stroke={a} strokeWidth="4" strokeLinecap="round" fill="none" />)}
      <path d="M30 80 C50 50 150 52 176 70 C182 76 182 86 176 92 C150 110 50 112 30 80 Z" fill={fill} />
      {[...Array(7)].map((_, i) => <circle key={i} cx={60 + i * 14} cy={74 + (i % 3) * 5} r="2.5" fill={a} opacity=".5" />)}
      {eye(160, 76, 6)}
    </g>
  ),
}

// A small swimming fish silhouette for decoration
export function FishSilhouette({ className = '', color = 'currentColor', style }) {
  return (
    <svg viewBox="0 0 60 30" className={className} style={style} aria-hidden="true">
      <path d="M2 15 C10 4 34 2 48 15 C34 28 10 26 2 15 Z M46 15 L58 5 L55 15 L58 25 Z" fill={color} />
    </svg>
  )
}
