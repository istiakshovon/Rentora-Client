/** Read JSON from localStorage, or return the fallback value. */
export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback
  }

  try {
    const savedValue = window.localStorage.getItem(key)

    if (savedValue === null) {
      return fallback
    }

    return JSON.parse(savedValue) as T
  } catch {
    return fallback
  }
}

/** Save any JSON-friendly value to localStorage. */
export function writeStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The browser may block storage in private mode, so we simply ignore it.
  }
}
