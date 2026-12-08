import { computed, reactive, readonly } from 'vue'
import { authApi } from '@/api'

/**
 * Logged-in user + Sanctum token. A tiny store, no Pinia needed.
 * The token lives in localStorage, so a page refresh keeps the user logged in.
 */
const TOKEN_KEY = 'gezegen.token'

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function writeToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* private mode: keep it in memory only */
  }
}

const state = reactive({
  token: readToken(),
  user: null,
  ready: false, // true after the first /me check
})

async function init() {
  if (state.token && !state.user) {
    try {
      state.user = await authApi.me()
    } catch {
      clear()
    }
  }
  state.ready = true
}

function setSession({ user, token }) {
  state.token = token
  state.user = user
  writeToken(token)
}

function clear() {
  state.token = null
  state.user = null
  writeToken(null)
}

async function login(credentials) {
  setSession(await authApi.login(credentials))
}

async function register(payload) {
  setSession(await authApi.register(payload))
}

async function logout() {
  try {
    await authApi.logout()
  } catch {
    /* the token may already be dead; clear anyway */
  }
  clear()
}

function setUser(user) {
  state.user = user
}

export function useAuth() {
  return {
    state: readonly(state),
    user: computed(() => state.user),
    token: computed(() => state.token),
    isLoggedIn: computed(() => Boolean(state.token)),
    init,
    login,
    register,
    logout,
    clear,
    setUser,
  }
}
