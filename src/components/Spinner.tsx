export function Spinner({ className = 'size-6' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block animate-spin rounded-full border-4 border-gray-300 border-t-gray-700 dark:border-cocoa-600 dark:border-t-cocoa-200 ${className}`}
    />
  )
}
