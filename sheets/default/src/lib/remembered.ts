// What the sheet remembers in this browser (or web view) only: the open tab. Without storage (a
// private window), a value lasts for the page.

export function recall(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // remembered for this page only
  }
}
