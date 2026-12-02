import type { ReactNode } from 'react'

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl lg:text-3xl">{title}</h1>
      {children && <div className="mt-4 text-lg text-muted">{children}</div>}
    </div>
  )
}
