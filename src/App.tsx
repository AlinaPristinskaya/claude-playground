import { useEffect, useState } from 'react'
import { fetchShows, type Show } from './api/tvmaze'
import { ShowCard } from './components/ShowCard'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; shows: Show[] }

function App() {
  const [state, setState] = useState<State>({ status: 'loading' })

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

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Каталог серіалів</h1>

      {state.status === 'loading' && (
        <div role="status" className="flex items-center gap-3 text-gray-600">
          <span className="size-6 animate-spin rounded-full border-4 border-gray-300 border-t-gray-700" />
          Завантаження…
        </div>
      )}

      {state.status === 'error' && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
          <p className="font-semibold">Не вдалося завантажити серіали</p>
          <p className="text-sm">{state.message}</p>
        </div>
      )}

      {state.status === 'success' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {state.shows.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </div>
      )}
    </main>
  )
}

export default App
