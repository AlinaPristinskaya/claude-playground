import { useState } from 'react'
import type { Show } from '../api/tvmaze'
import { Field } from './Field'
import { formatYears } from './showFormat'
import { Spinner } from './Spinner'

const cardClass =
  'relative overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200 dark:bg-cocoa-800 dark:ring-cocoa-700'

function NoImage() {
  return (
    <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-100 text-sm text-gray-500 dark:bg-cocoa-700 dark:text-cocoa-400">
      Немає зображення
    </div>
  )
}

/** Placeholder card shown while the catalog is loading. */
export function ShowCardSkeleton() {
  return (
    <div className={cardClass}>
      <div className="flex aspect-[2/3] w-full items-center justify-center bg-gray-100 dark:bg-cocoa-700">
        <Spinner />
      </div>
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-cocoa-700" />
        <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-cocoa-700" />
        <div className="h-3 w-2/3 rounded bg-gray-200 dark:bg-cocoa-700" />
      </div>
    </div>
  )
}

export function ShowCard({ show, onSelect }: { show: Show; onSelect: () => void }) {
  const [image, setImage] = useState<'loading' | 'loaded' | 'error'>('loading')

  return (
    <article
      className={`${cardClass} hover:ring-gray-400 has-focus-visible:ring-2 has-focus-visible:ring-gray-700 dark:hover:ring-cocoa-400 dark:has-focus-visible:ring-cocoa-200`}
    >
      {show.image && image !== 'error' ? (
        <div className="relative aspect-[2/3] w-full bg-gray-100 dark:bg-cocoa-700">
          <img
            src={show.image.medium}
            alt={show.name}
            loading="lazy"
            onLoad={() => setImage('loaded')}
            onError={() => setImage('error')}
            className="size-full object-cover"
          />
          {image === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Spinner />
            </div>
          )}
        </div>
      ) : (
        <NoImage />
      )}
      <div className="p-3">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-cocoa-100">
          <button
            type="button"
            onClick={onSelect}
            className="cursor-pointer text-left after:absolute after:inset-0 focus:outline-none"
          >
            {show.name}
          </button>
        </h2>
        <dl className="mt-1 space-y-0.5 text-xs">
          <Field label="Роки">{formatYears(show.premiered, show.ended)}</Field>
          <Field label="Жанри">{show.genres.length > 0 ? show.genres.join(', ') : '—'}</Field>
        </dl>
      </div>
    </article>
  )
}
