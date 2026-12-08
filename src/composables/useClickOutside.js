import { onBeforeUnmount, onMounted } from 'vue'

/** Call `handler` when the user clicks outside the element in `target` (a template ref). */
export function useClickOutside(target, handler) {
  function listener(event) {
    if (target.value && !target.value.contains(event.target)) handler(event)
  }

  onMounted(() => document.addEventListener('pointerdown', listener))
  onBeforeUnmount(() => document.removeEventListener('pointerdown', listener))
}
