import { useEffect, useState } from 'react'
import { fetchShows, searchShows, type SearchResult, type Show } from './api/tvmaze'
import { ShowCard, ShowCardSkeleton } from './components/ShowCard'
import { ShowDetailsCard } from './components/ShowDetailsCard'
import { ShowModal } from './components/ShowModal'
import { Spinner } from './components/Spinner'
import { ThemeToggle } from './components/ThemeToggle'

const SEARCH_DEBOUNCE_MS = 400
const SKELETON_COUNT = 8
const CATALOG_GRID = 'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; shows: Show[] }

type SearchOutcome = { query: string } & (
  | { status: 'error'; message: string }
  | { status: 'empty' }
  | { status: 'success'; results: SearchResult[] }
)

type SearchState = { status: 'idle' } | { status: 'loading' } | SearchOutcome

function Loading() {
  return (
    <div role="status" className="flex items-center gap-3 text-gray-600 dark:text-cocoa-300">
      <Spinner />
      Завантаження…
    </div>
  )
}

function App() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [query, setQuery] = useState('')
  const [outcome, setOutcome] = useState<SearchOutcome | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const trimmedQuery = query.trim()
  const search: SearchState = !trimmedQuery
    ? { status: 'idle' }
    : outcome?.query === trimmedQuery
      ? outcome
      : { status: 'loading' }

  useEffect(() => {
    const controller = new AbortController()
    fetchShows(controller.signal)
      .then((shows) => setState({ status: 'success', shows }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!trimmedQuery) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchShows(trimmedQuery, controller.signal)
        .then((results) =>
          setOutcome(
            results.length > 0
              ? { query: trimmedQuery, status: 'success', results }
              : { query: trimmedQuery, status: 'empty' },
          ),
        )
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          const message = error instanceof Error ? error.message : String(error)
          setOutcome({ query: trimmedQuery, status: 'error', message })
        })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmedQuery])

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-cocoa-100">Каталог серіалів</h1>
        <ThemeToggle />
      </header>

      <form role="search" className="mb-6 flex gap-2" onSubmit={(event) => event.preventDefault()}>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Пошук серіалу за назвою"
          placeholder="Назва серіалу…"
          className="w-full max-w-md rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-gray-500 focus:outline-none dark:border-cocoa-600 dark:bg-cocoa-800 dark:text-cocoa-100 dark:placeholder-cocoa-400 dark:focus:border-cocoa-300"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 dark:border-cocoa-600 dark:text-cocoa-200 dark:hover:bg-cocoa-800"
          >
            Очистити
          </button>
        )}
      </form>

      {search.status === 'loading' && <Loading />}

      {search.status === 'error' && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
          <p className="font-semibold">Не вдалося виконати пошук</p>
          <p className="text-sm">{search.message}</p>
        </div>
      )}

      {search.status === 'empty' && (
        <p role="status" className="text-gray-700 dark:text-cocoa-300">
          Немає серіалу з такою назвою
        </p>
      )}

      {search.status === 'success' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {search.results.map((result) => (
            <ShowDetailsCard
              key={result.show.id}
              result={result}
              onSelect={() => setSelectedId(result.show.id)}
            />
          ))}
        </div>
      )}

      {search.status === 'idle' && state.status === 'loading' && (
        <>
          <Loading />
          <div className={`mt-4 ${CATALOG_GRID}`} aria-hidden="true">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <ShowCardSkeleton key={index} />
            ))}
          </div>
        </>
      )}

      {search.status === 'idle' && state.status === 'error' && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
          <p className="font-semibold">Не вдалося завантажити серіали</p>
          <p className="text-sm">{state.message}</p>
        </div>
      )}

      {search.status === 'idle' && state.status === 'success' && (
        <div className={CATALOG_GRID}>
          {state.shows.map((show) => (
            <ShowCard key={show.id} show={show} onSelect={() => setSelectedId(show.id)} />
          ))}
        </div>
      )}

      {selectedId !== null && (
        <ShowModal key={selectedId} showId={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </main>
  )
}

export default App
