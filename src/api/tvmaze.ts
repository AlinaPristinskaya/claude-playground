const API_URL = 'https://api.tvmaze.com'
const SHOWS_URL = `${API_URL}/shows?page=0`
const SHOWS_LIMIT = 20

export interface Show {
  id: number
  name: string
  image: { medium: string; original: string } | null
  premiered: string | null
  ended: string | null
  genres: string[]
}

export interface ShowDetails extends Show {
  rating: { average: number | null }
  status: string
  network: { name: string } | null
  webChannel: { name: string } | null
  summary: string | null
}

export interface CastMember {
  person: { id: number; name: string }
  character: { id: number; name: string }
}

export interface ShowFull extends ShowDetails {
  language: string | null
  runtime: number | null
  averageRuntime: number | null
  schedule: { time: string; days: string[] }
  officialSite: string | null
  _embedded?: { cast: CastMember[] }
}

export interface SearchResult {
  show: ShowDetails
  /** null when the cast request failed */
  cast: CastMember[] | null
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return (await response.json()) as T
}

export async function fetchShows(signal?: AbortSignal): Promise<Show[]> {
  const shows = await fetchJson<Show[]>(SHOWS_URL, signal)
  return shows.slice(0, SHOWS_LIMIT)
}

export async function searchShows(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
  const matches = await fetchJson<{ show: ShowDetails }[]>(
    `${API_URL}/search/shows?q=${encodeURIComponent(query)}`,
    signal,
  )
  const casts = await Promise.allSettled(
    matches.map(({ show }) => fetchJson<CastMember[]>(`${API_URL}/shows/${show.id}/cast`, signal)),
  )
  signal?.throwIfAborted()
  return matches.map(({ show }, index) => {
    const cast = casts[index]
    return { show, cast: cast.status === 'fulfilled' ? cast.value : null }
  })
}

export function fetchShowFull(id: number, signal?: AbortSignal): Promise<ShowFull> {
  return fetchJson<ShowFull>(`${API_URL}/shows/${id}?embed=cast`, signal)
}
