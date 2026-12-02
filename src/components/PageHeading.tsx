import type { ReactNode } from 'react'

export function PageHeading({ title, label, children }: { title: string; label?: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      {label && <p className="label mb-4 text-accent">{label}</p>}
      <h1 className="text-h1">{title}</h1>
      {children && <div className="mt-5 text-body-lg text-muted">{children}</div>}
    </div>
  )
}
