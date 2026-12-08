/**
 * Turn an axios error into something a form can show.
 *   message: one line for an alert
 *   fields:  { field: 'first error' } from a Laravel 422 answer
 *   code:    the backend's own error code (e.g. "payment_expired"), if any
 */
export function parseApiError(error, fallback = 'Something went wrong.') {
  const data = error?.response?.data ?? {}
  const fields = {}

  for (const [key, messages] of Object.entries(data.errors ?? {})) {
    fields[key] = Array.isArray(messages) ? messages[0] : String(messages)
  }

  let message = data.message || fallback
  if (!error?.response) message = 'network'

  return { status: error?.response?.status ?? 0, message, fields, code: data.code ?? null }
}
