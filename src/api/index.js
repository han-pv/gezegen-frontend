import http from './http'

/**
 * Every backend endpoint in one place. Each function returns the response body (res.data).
 * List endpoints with pagination return { data, links, meta } (Laravel resource collection).
 */
const body = (request) => request.then((res) => res.data)

export const authApi = {
  register: (payload) => body(http.post('/register', payload)),
  login: (payload) => body(http.post('/login', payload)),
  me: () => body(http.get('/me')).then((res) => res.data),
  logout: () => body(http.post('/logout')),
}

export const profileApi = {
  update: (payload) => body(http.put('/profile', payload)).then((res) => res.data),
  uploadAvatar: (file) => {
    const form = new FormData()
    form.append('avatar', file)
    return body(http.post('/profile/avatar', form)).then((res) => res.data)
  },
  removeAvatar: () => body(http.delete('/profile/avatar')).then((res) => res.data),
  updatePassword: (payload) => body(http.put('/profile/password', payload)),
}

export const citiesApi = {
  list: () => body(http.get('/cities')).then((res) => res.data),
  get: (slug) => body(http.get(`/cities/${slug}`)).then((res) => res.data),
}

export const hotelsApi = {
  list: (params) => body(http.get('/hotels', { params })),
  get: (slug) => body(http.get(`/hotels/${slug}`)).then((res) => res.data),
}

export const reviewsApi = {
  list: (hotelSlug, page = 1) => body(http.get(`/hotels/${hotelSlug}/reviews`, { params: { page } })),
  create: (hotelSlug, { rating, body: text, photos = [] }) => {
    const form = new FormData()
    form.append('rating', rating)
    form.append('body', text)
    photos.forEach((file) => form.append('photos[]', file))
    return body(http.post(`/hotels/${hotelSlug}/reviews`, form)).then((res) => res.data)
  },
  reply: (reviewId, text) => body(http.post(`/reviews/${reviewId}/reply`, { body: text })).then((res) => res.data),
  update: (reviewId, payload) => body(http.put(`/reviews/${reviewId}`, payload)).then((res) => res.data),
  remove: (reviewId) => body(http.delete(`/reviews/${reviewId}`)),
}

/** Room types of a hotel. With { check_in, check_out, rooms } every room also has rooms_left, nights, stay_price. */
export const roomsApi = {
  list: (hotelSlug, params) => body(http.get(`/hotels/${hotelSlug}/rooms`, { params })).then((res) => res.data),
}

export const airportsApi = {
  list: (params) => body(http.get('/airports', { params })).then((res) => res.data),
}

export const flightsApi = {
  search: (params) => body(http.get('/flights', { params })),
  get: (id) => body(http.get(`/flights/${id}`)).then((res) => res.data),
}

export const bookingsApi = {
  list: (page = 1) => body(http.get('/bookings', { params: { page } })),
  get: (code) => body(http.get(`/bookings/${code}`)).then((res) => res.data),
  create: (payload) => body(http.post('/bookings', payload)).then((res) => res.data),
  pay: (code) => body(http.post(`/bookings/${code}/pay`)).then((res) => res.data),
  cancel: (code) => body(http.post(`/bookings/${code}/cancel`)).then((res) => res.data),
}

export const hotelBookingsApi = {
  list: (page = 1) => body(http.get('/hotel-bookings', { params: { page } })),
  get: (code) => body(http.get(`/hotel-bookings/${code}`)).then((res) => res.data),
  create: (payload) => body(http.post('/hotel-bookings', payload)).then((res) => res.data),
  pay: (code) => body(http.post(`/hotel-bookings/${code}/pay`)).then((res) => res.data),
  cancel: (code) => body(http.post(`/hotel-bookings/${code}/cancel`)).then((res) => res.data),
}

export const chatApi = {
  send: (message, history) => body(http.post('/chat', { message, history }, { timeout: 90000 })),
}
