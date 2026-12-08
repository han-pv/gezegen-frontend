import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { parseApiError } from '@/utils/errors'

/**
 * Form state + submit helper.
 *   const { form, errors, error, busy, submit } = useForm({ username: '' })
 *   const ok = await submit(() => api.login(form))   // false when it failed
 * 422 field errors land in `errors`, a general message in `error`.
 */
export function useForm(initial = {}) {
  const { t } = useI18n()
  const form = reactive({ ...initial })
  const errors = ref({})
  const error = ref('')
  const errorCode = ref(null)
  const busy = ref(false)

  async function submit(action) {
    busy.value = true
    errors.value = {}
    error.value = ''
    errorCode.value = null
    try {
      return (await action(form)) ?? true
    } catch (e) {
      const parsed = parseApiError(e)
      errors.value = parsed.fields
      errorCode.value = parsed.code
      error.value = parsed.message === 'network' ? t('errors.network') : parsed.message
      return false
    } finally {
      busy.value = false
    }
  }

  function reset(values = initial) {
    Object.assign(form, values)
    errors.value = {}
    error.value = ''
  }

  return { form, errors, error, errorCode, busy, submit, reset }
}
