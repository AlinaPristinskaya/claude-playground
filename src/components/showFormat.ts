export function formatYears(premiered: string | null, ended: string | null): string {
  if (!premiered) return '—'
  const start = premiered.slice(0, 4)
  return ended ? `${start}–${ended.slice(0, 4)}` : `${start}–`
}

export function stripHtml(html: string): string {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim() ?? ''
}
