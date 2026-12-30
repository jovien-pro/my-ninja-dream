// Storage may be disabled for a local file or a private browser session.
const prefix = 'my-ninja-dream.'
export function preference(key) {
  try {
    return localStorage.getItem(prefix + key)
  } catch {
    return null
  }
}
export function remember(key, value) {
  try {
    localStorage.setItem(prefix + key, value)
  } catch {
    // The current session keeps the selected setting.
  }
}
