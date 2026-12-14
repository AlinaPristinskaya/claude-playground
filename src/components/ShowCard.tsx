import type { Show } from '../api/tvmaze'

export function ShowCard({ show, onSelect }: { show: Show; onSelect: () => void }) {
  return (
    <article className="relative overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200 hover:ring-gray-400 has-focus-visible:ring-2 has-focus-visible:ring-gray-700 dark:bg-cocoa-800 dark:ring-cocoa-700 dark:hover:ring-cocoa-400 dark:has-focus-visible:ring-cocoa-200">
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
      <h2 className="p-3 text-sm font-semibold text-gray-900 dark:text-cocoa-100">
        <button
          type="button"
          onClick={onSelect}
          className="cursor-pointer text-left after:absolute after:inset-0 focus:outline-none"
        >
          {show.name}
        </button>
      </h2>
    </article>
  )
}
