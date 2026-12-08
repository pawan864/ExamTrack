/**
 * Updates URL query parameters without triggering a full Next.js server navigation.
 * Ensures page reloads (F5) restore the user's current view, tab, or test player.
 */
export function updateUrlQuery(updates: Record<string, string | null | undefined>) {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined || value === '') {
      url.searchParams.delete(key)
    } else {
      url.searchParams.set(key, value)
    }
  }
  const nextUrl = `${url.pathname}${url.search}${url.hash}`
  window.history.replaceState(window.history.state, '', nextUrl)
}
