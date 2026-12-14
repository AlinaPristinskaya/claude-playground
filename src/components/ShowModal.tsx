import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { fetchShowFull, type ShowFull } from '../api/tvmaze'
import { Field } from './Field'
import { formatYears, stripHtml } from './showFormat'

const CAST_LIMIT = 10
const NO_DATA = 'Немає даних'

const DAYS_UK: Record<string, string> = {
  Monday: 'Понеділок',
  Tuesday: 'Вівторок',
  Wednesday: 'Середа',
  Thursday: 'Четвер',
  Friday: "П'ятниця",
  Saturday: 'Субота',
  Sunday: 'Неділя',
}

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; show: ShowFull }

function orNoData(value: string | null | undefined): string {
  return value?.trim() ? value : NO_DATA
}

function safeHttpUrl(value: string | null): string | null {
  if (!value) return null
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:' ? value : null
  } catch {
    return null
  }
}

function formatSchedule({ days, time }: ShowFull['schedule']): string {
  const parts = [days.map((day) => DAYS_UK[day] ?? day).join(', '), time].filter(Boolean)
  return orNoData(parts.join(', '))
}

function ShowInfo({ show }: { show: ShowFull }) {
  const runtime = show.runtime ?? show.averageRuntime
  const cast = show._embedded?.cast ?? []
  const summary = show.summary ? stripHtml(show.summary) : ''
  const officialSite = safeHttpUrl(show.officialSite)

  return (
    <div className="grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      {show.image ? (
        <img
          src={show.image.original}
          alt={show.name}
          className="aspect-[2/3] w-full rounded-md object-cover"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center rounded-md bg-gray-100 text-sm text-gray-500 dark:bg-cocoa-700 dark:text-cocoa-400">
          Немає зображення
        </div>
      )}
      <div>
        <h2 id="show-modal-title" className="mb-3 pr-8 text-2xl font-bold text-gray-900 dark:text-cocoa-100">
          {show.name}
        </h2>
        <dl className="space-y-1 text-sm">
          <Field label="Роки">{show.premiered ? formatYears(show.premiered, show.ended) : NO_DATA}</Field>
          <Field label="Рейтинг">
            {show.rating.average !== null ? `★ ${show.rating.average}` : NO_DATA}
          </Field>
          <Field label="Жанри">{orNoData(show.genres.join(', '))}</Field>
          <Field label="Статус">{orNoData(show.status)}</Field>
          <Field label="Канал">{orNoData(show.network?.name ?? show.webChannel?.name)}</Field>
          <Field label="Мова">{orNoData(show.language)}</Field>
          <Field label="Тривалість серії">{runtime ? `${runtime} хв` : NO_DATA}</Field>
          <Field label="Розклад">{formatSchedule(show.schedule)}</Field>
          <Field label="Офіційний сайт">
            {officialSite ? (
              <a
                href={officialSite}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-blue-700 underline dark:text-amber-300"
              >
                {officialSite}
              </a>
            ) : (
              NO_DATA
            )}
          </Field>
          <Field label="Актори">
            {cast.length > 0
              ? cast
                  .slice(0, CAST_LIMIT)
                  .map(({ person, character }) => `${person.name} (${character.name})`)
                  .join(', ')
              : NO_DATA}
          </Field>
        </dl>
        <p className="mt-3 text-sm text-gray-700 dark:text-cocoa-300">{summary || 'Немає опису'}</p>
      </div>
    </div>
  )
}

export function ShowModal({ showId, onClose }: { showId: number; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<State>({ status: 'loading' })
  const pressedOnBackdrop = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchShowFull(showId, controller.signal)
      .then((show) => setState({ status: 'success', show }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })
    return () => controller.abort()
  }, [showId])

  function close() {
    dialogRef.current?.close()
  }

  // The content wrapper fills the dialog, so an event on the dialog itself is an event on the backdrop
  function handlePointerDown(event: PointerEvent<HTMLDialogElement>) {
    pressedOnBackdrop.current = event.target === event.currentTarget
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    // Close only when both press and release hit the backdrop (not a text selection dragged out),
    // and ignore the second click of a double-click that opened the modal
    if (pressedOnBackdrop.current && event.target === event.currentTarget && event.detail <= 1) close()
    pressedOnBackdrop.current = false
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      aria-labelledby={state.status === 'success' ? 'show-modal-title' : undefined}
      aria-label={state.status === 'success' ? undefined : 'Деталі серіалу'}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-lg bg-white p-0 shadow-xl backdrop:bg-black/60 dark:bg-cocoa-800"
    >
      <div className="relative p-6">
        <button
          type="button"
          onClick={close}
          aria-label="Закрити"
          className="absolute top-3 right-3 flex size-9 cursor-pointer items-center justify-center rounded-full text-2xl leading-none text-gray-600 hover:bg-gray-100 dark:text-cocoa-300 dark:hover:bg-cocoa-700"
        >
          ×
        </button>

        {state.status === 'loading' && (
          <div role="status" className="flex items-center gap-3 py-8 text-gray-600 dark:text-cocoa-300">
            <span className="size-6 animate-spin rounded-full border-4 border-gray-300 border-t-gray-700 dark:border-cocoa-600 dark:border-t-cocoa-200" />
            Завантаження…
          </div>
        )}

        {state.status === 'error' && (
          <div role="alert" className="mr-10 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
            <p className="font-semibold">Не вдалося завантажити дані серіалу</p>
            <p className="text-sm">{state.message}</p>
          </div>
        )}

        {state.status === 'success' && <ShowInfo show={state.show} />}
      </div>
    </dialog>
  )
}
