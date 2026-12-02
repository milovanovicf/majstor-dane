/**
 * The workshop's own copperplate logo (public/logo.png, the client's only copy). Used as a mask so
 * it takes the text colour instead of the file's pure black.
 */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Majstor Dane"
      className={`block aspect-[485/104] bg-current [mask:url(/logo.png)_center/contain_no-repeat] ${className}`}
    />
  )
}
