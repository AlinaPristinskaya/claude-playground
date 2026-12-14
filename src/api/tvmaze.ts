const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'
const SHOWS_LIMIT = 20

export interface Show {
  id: number
  name: string
  image: { medium: string; original: string } | null
}

export async function fetchShows(signal?: AbortSignal): Promise<Show[]> {
  const response = await fetch(SHOWS_URL, { signal })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const shows = (await response.json()) as Show[]
  return shows.slice(0, SHOWS_LIMIT)
}
