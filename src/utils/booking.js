/**
 * Mirrors of the backend rules in app/Models/Booking.php and app/Models/HotelBooking.php.
 * They are only used for UI hints; the backend always decides.
 */
export const MAX_PASSENGERS = 9
export const PAYMENT_TIMEOUT_MINUTES = 5
export const FULL_REFUND_HOURS_BEFORE_DEPARTURE = 24

// Hotels (app/Models/HotelBooking.php)
export const MAX_ROOMS = 5
export const MAX_NIGHTS = 30
export const CHECK_IN_TIME = '14:00'
export const CHECK_OUT_TIME = '12:00'

export const STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
}

/** A day as "YYYY-MM-DD" in local time, `days` from today (for <input type="date">). */
export function dayIso(days = 0) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date - offset).toISOString().slice(0, 10)
}

export function todayIso() {
  return dayIso(0)
}

/** "YYYY-MM-DD" + n days */
export function addDaysIso(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + days))
  return date.toISOString().slice(0, 10)
}

/** Nights between two "YYYY-MM-DD" days (0 when the range is not valid). */
export function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  const nights = Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000)
  return nights > 0 ? nights : 0
}

export function emptyPassenger() {
  return { full_name: '', passport_number: '', birth_date: '' }
}
