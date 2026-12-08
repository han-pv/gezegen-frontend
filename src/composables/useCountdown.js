import { computed, onBeforeUnmount, ref, watch } from 'vue'

/**
 * Seconds left until `deadline` (a getter returning an ISO date or null).
 * Calls onExpire once when it reaches zero.
 */
export function useCountdown(deadline, onExpire = () => {}) {
  const now = ref(Date.now())
  let timer = null
  let fired = false

  const secondsLeft = computed(() => {
    const end = deadline()
    if (!end) return 0
    return Math.max(0, Math.floor((new Date(end).getTime() - now.value) / 1000))
  })

  const label = computed(() => {
    const m = Math.floor(secondsLeft.value / 60)
    const s = secondsLeft.value % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  function stop() {
    clearInterval(timer)
    timer = null
  }

  function start() {
    stop()
    fired = false
    now.value = Date.now()
    if (!deadline()) return
    timer = setInterval(() => {
      now.value = Date.now()
      if (secondsLeft.value === 0 && !fired) {
        fired = true
        stop()
        onExpire()
      }
    }, 1000)
  }

  watch(deadline, start, { immediate: true })
  onBeforeUnmount(stop)

  return { secondsLeft, label }
}
