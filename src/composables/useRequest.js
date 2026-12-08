import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { parseApiError } from '@/utils/errors'

/**
 * Load data with loading / error state.
 *   const { data, loading, error, notFound, run } = useRequest(() => hotelsApi.get(slug))
 */
export function useRequest(loader, initialData = null) {
  const { t } = useI18n()
  const data = ref(initialData)
  const loading = ref(false)
  const error = ref('')
  const notFound = ref(false)
  let lastCall = 0

  async function run(...args) {
    const call = ++lastCall
    loading.value = true
    error.value = ''
    notFound.value = false
    try {
      const result = await loader(...args)
      if (call === lastCall) data.value = result
      return result
    } catch (e) {
      if (call !== lastCall) return
      const parsed = parseApiError(e)
      notFound.value = parsed.status === 404
      error.value = parsed.message === 'network' ? t('errors.network') : parsed.message
    } finally {
      if (call === lastCall) loading.value = false
    }
  }

  return { data, loading, error, notFound, run }
}
