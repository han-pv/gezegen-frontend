import axios from 'axios'

/**
 * One axios instance for the whole app.
 * - adds "Authorization: Bearer <token>" when the user is logged in
 * - adds "Accept-Language" so the backend can answer in the chosen language
 * - on 401 calls the handler the auth store registered (log out + go to login)
 */
const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { Accept: 'application/json' },
  timeout: 30000,
})

let getToken = () => null
let getLocale = () => 'en'
let onUnauthorized = () => {}

export function configureHttp(options) {
  if (options.getToken) getToken = options.getToken
  if (options.getLocale) getLocale = options.getLocale
  if (options.onUnauthorized) onUnauthorized = options.onUnauthorized
}

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['Accept-Language'] = getLocale()
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getToken()) onUnauthorized()
    return Promise.reject(error)
  },
)

export default http
