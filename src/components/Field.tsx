import type { ReactNode } from 'react'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="inline font-semibold text-gray-700 dark:text-cocoa-300">{label}: </dt>
      <dd className="inline text-gray-900 dark:text-cocoa-100">{children}</dd>
    </div>
  )
}
