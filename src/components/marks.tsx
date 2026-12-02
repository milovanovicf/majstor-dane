/** A saddle-stitched seam: the dashes of a hand-sewn line, used between sections. */
export function Stitch({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden className={`block h-3 w-full ${className}`} preserveAspectRatio="none">
      <line x1="0" y1="6" x2="100%" y2="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="9 6" />
    </svg>
  )
}

/** A high-heeled shoe in profile, drawn as one closed line: toe, sole, heel, back and topline. */
export function HeelProfile({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 132"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M80 94 C 54 88, 24 96, 14 112 C 9 120, 14 124, 26 124 L 74 124 C 114 124, 152 98, 180 62 C 181 86, 184 106, 188 124 L 193 124 C 193 104, 195 84, 201 66 C 206 52, 208 40, 205 28 C 178 40, 118 78, 80 94 Z" />
    </svg>
  )
}
