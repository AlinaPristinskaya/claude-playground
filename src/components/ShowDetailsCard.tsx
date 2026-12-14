import type { SearchResult } from '../api/tvmaze'
import type { ReactNode } from 'react'

const CAST_LIMIT = 5

function formatYears(premiered: string | null, ended: string | null): string {
  if (!premiered) return '—'
  const start = premiered.slice(0, 4)
  return ended ? `${start}–${ended.slice(0, 4)}` : `${start}–`
}

function stripHtml(html: string): string {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim() ?? ''
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="inline font-semibold text-gray-700 dark:text-cocoa-300">{label}: </dt>
      <dd className="inline text-gray-900 dark:text-cocoa-100">{children}</dd>
    </div>
  )
}

export function ShowDetailsCard({ result }: { result: SearchResult }) {
  const { show, cast } = result
  const channel = show.network?.name ?? show.webChannel?.name
  const summary = show.summary ? stripHtml(show.summary) : ''

  let castText: string
  if (cast === null) castText = 'Не вдалося завантажити акторів'
  else if (cast.length === 0) castText = 'Немає даних'
  else
    castText = cast
      .slice(0, CAST_LIMIT)
      .map(({ person, character }) => `${person.name} (${character.name})`)
      .join(', ')

  return (
    <article className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200 dark:bg-cocoa-800 dark:ring-cocoa-700">
      {show.image ? (
        <img
          src={show.image.medium}
          alt={show.name}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-100 text-sm text-gray-500 dark:bg-cocoa-700 dark:text-cocoa-400">
          Немає зображення
        </div>
      )}
      <div className="p-4">
        <h2 className="mb-2 text-lg font-bold text-gray-900 dark:text-cocoa-100">{show.name}</h2>
        <dl className="space-y-1 text-sm">
          <Field label="Роки">{formatYears(show.premiered, show.ended)}</Field>
          <Field label="Рейтинг">
            {show.rating.average !== null ? `★ ${show.rating.average}` : 'Немає рейтингу'}
          </Field>
          <Field label="Жанри">{show.genres.length > 0 ? show.genres.join(', ') : '—'}</Field>
          <Field label="Статус">{show.status}</Field>
          <Field label="Канал">{channel ?? '—'}</Field>
          <Field label="Актори">{castText}</Field>
        </dl>
        <p className="mt-2 text-sm text-gray-700 dark:text-cocoa-300">{summary || 'Немає опису'}</p>
      </div>
    </article>
  )
}
