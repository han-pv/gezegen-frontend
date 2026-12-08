import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/stores/auth'

/**
 * meta.auth:  only for logged-in users (otherwise -> login, then back)
 * meta.guest: only for guests (login / register)
 * Pages are lazy loaded: each one is its own small JS file.
 */
const routes = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
  { path: '/cities/:slug', name: 'city', component: () => import('@/views/CityView.vue'), props: true },
  { path: '/hotels', name: 'hotels', component: () => import('@/views/HotelsView.vue') },
  { path: '/hotels/:slug', name: 'hotel', component: () => import('@/views/HotelView.vue'), props: true },
  { path: '/flights', name: 'flights', component: () => import('@/views/FlightsView.vue') },
  { path: '/flights/:id', name: 'flight', component: () => import('@/views/FlightView.vue'), props: true },
  {
    path: '/bookings/:code',
    name: 'booking',
    component: () => import('@/views/BookingView.vue'),
    props: true,
    meta: { auth: true },
  },
  {
    path: '/hotel-bookings/:code',
    name: 'hotel-booking',
    component: () => import('@/views/HotelBookingView.vue'),
    props: true,
    meta: { auth: true },
  },
  { path: '/my/bookings', name: 'my-bookings', component: () => import('@/views/MyBookingsView.vue'), meta: { auth: true } },
  { path: '/profile', name: 'profile', component: () => import('@/views/ProfileView.vue'), meta: { auth: true } },
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { guest: true } },
  { path: '/register', name: 'register', component: () => import('@/views/RegisterView.vue'), meta: { guest: true } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 80 }
    if (to.path === from.path) return false // only the query changed (filters, page)
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const auth = useAuth()
  if (!auth.state.ready) await auth.init()

  if (to.meta.auth && !auth.isLoggedIn.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guest && auth.isLoggedIn.value) {
    return { name: 'home' }
  }
})

export default router
