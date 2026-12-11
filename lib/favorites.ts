const FAVORITES_KEY = "rentora:favorites"

/**
 * Favorites are temporary and live only in this browser. Keeping the storage
 * access in one place makes it easy to replace with a database API later.
 */
export function readFavorites(): string[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const saved = window.localStorage.getItem(FAVORITES_KEY)

    if (!saved) {
      return []
    }

    const parsed: unknown = JSON.parse(saved)

    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : []
  } catch {
    return []
  }
}

export function writeFavorites(ids: string[]) {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids))
  } catch {
    // Storage can be blocked in private mode, so fail quietly.
  }
}

export function toggleFavorite(id: string) {
  const current = readFavorites()
  const saved = !current.includes(id)
  const favorites = saved
    ? [...current, id]
    : current.filter((favoriteId) => favoriteId !== id)

  writeFavorites(favorites)

  return { favorites, saved }
}
