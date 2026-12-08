import { computed, onMounted, ref } from 'vue'
import { useForm } from './useForm'
import { useRequest } from './useRequest'
import { STATUS } from '@/utils/booking'

/**
 * Shared logic of the flight and hotel booking pages.
 *   api: { get(code), pay(code), cancel(code) }  (bookingsApi or hotelBookingsApi)
 */
export function useBookingPage(api, code) {
  const { data: booking, loading, error, notFound, run: reload } = useRequest(() => api.get(code()))
  onMounted(reload)

  const payment = useForm()
  const justPaid = ref(false)
  const cancelOpen = ref(false)

  const canCancel = computed(() => [STATUS.PENDING, STATUS.CONFIRMED].includes(booking.value?.status))

  async function pay() {
    const paid = await payment.submit(() => api.pay(code()))
    if (paid) {
      booking.value = paid
      justPaid.value = true
    } else if (payment.errorCode.value === 'payment_expired') {
      reload() // the backend cancelled it: show the new state
    }
  }

  function onCancelled(updated) {
    booking.value = updated
    justPaid.value = false
  }

  return { booking, loading, error, notFound, reload, payment, justPaid, cancelOpen, canCancel, pay, onCancelled }
}
