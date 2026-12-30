// The fallback is only for progress stored as JSON in the browser.
export function copyProgress(data) {
  return typeof structuredClone === 'function' ? structuredClone(data) : JSON.parse(JSON.stringify(data))
}
