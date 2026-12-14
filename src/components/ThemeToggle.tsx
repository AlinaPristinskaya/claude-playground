import { useState } from 'react'

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))

  function toggle() {
    const next = !isDark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // localStorage may be unavailable; the theme still changes for this visit
    }
    setIsDark(next)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Темна тема"
      onClick={toggle}
      className="flex items-center gap-2 text-sm text-gray-700 dark:text-cocoa-300"
    >
      <span aria-hidden="true">☀</span>
      <span
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          isDark ? 'bg-amber-700' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${
            isDark ? 'translate-x-5.5' : 'translate-x-0.5'
          }`}
        />
      </span>
      <span aria-hidden="true">☾</span>
      <span>Темна тема</span>
    </button>
  )
}
