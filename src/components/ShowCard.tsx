import type { Show } from '../api/tvmaze'

export function ShowCard({ show }: { show: Show }) {
  return (
    <article className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200 dark:bg-cocoa-800 dark:ring-cocoa-700">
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
      <h2 className="p-3 text-sm font-semibold text-gray-900 dark:text-cocoa-100">{show.name}</h2>
    </article>
  )
}
