import { reactive } from 'vue'
import { chatApi } from '@/api'
import { parseApiError } from '@/utils/errors'

/**
 * Chat state shared by the floating widget and any "Ask the assistant" button.
 * The backend keeps nothing: we send the last messages as "history" each time.
 */
const HISTORY_LIMIT = 20 // the API accepts max 20 history items

const state = reactive({
  open: false,
  sending: false,
  error: '',
  messages: [], // { role: 'user' | 'assistant', content }
})

async function send(text) {
  const message = text.trim()
  if (!message || state.sending) return

  const history = state.messages.slice(-HISTORY_LIMIT).map(({ role, content }) => ({ role, content }))
  state.messages.push({ role: 'user', content: message })
  state.sending = true
  state.error = ''

  try {
    const { reply } = await chatApi.send(message, history)
    state.messages.push({ role: 'assistant', content: reply })
  } catch (e) {
    state.error = parseApiError(e).message
  } finally {
    state.sending = false
  }
}

function reset() {
  state.messages = []
  state.error = ''
}

export function useChat() {
  return {
    state,
    send,
    reset,
    open: () => (state.open = true),
    close: () => (state.open = false),
    toggle: () => (state.open = !state.open),
  }
}
