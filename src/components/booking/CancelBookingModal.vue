<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from '@/composables/useForm'
import { useFormat } from '@/composables/useFormat'
import { STATUS } from '@/utils/booking'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

/**
 * Shows what the customer gets back (from the API's refund_if_cancelled_now), then cancels.
 * Works for flights and hotels: pass the API call (code => Promise<booking>) and the "late fee" text key.
 */
const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  booking: { type: Object, required: true },
  cancelRequest: { type: Function, required: true },
  feeMessageKey: { type: String, default: 'booking.cancelFee' },
})
const emit = defineEmits(['cancelled'])

const { t } = useI18n()
const { money } = useFormat()
const { error, busy, submit } = useForm()

const preview = computed(() => props.booking.refund_if_cancelled_now)
const message = computed(() => {
  if (props.booking.status === STATUS.PENDING || !preview.value) return t('booking.cancelPending')
  if (preview.value.cancellation_fee > 0) {
    return t(props.feeMessageKey, { fee: money(preview.value.cancellation_fee), refund: money(preview.value.refund_amount) })
  }
  return t('booking.cancelFree', { amount: money(preview.value.refund_amount) })
})

async function confirm() {
  const booking = await submit(() => props.cancelRequest(props.booking.code))
  if (!booking) return
  open.value = false
  emit('cancelled', booking)
}
</script>

<template>
  <BaseModal v-model:open="open" :title="t('booking.cancelTitle')">
    <BaseAlert :type="preview?.cancellation_fee > 0 ? 'warning' : 'info'">{{ message }}</BaseAlert>
    <BaseAlert v-if="error" class="mt-3">{{ error }}</BaseAlert>
    <template #footer>
      <BaseButton variant="secondary" @click="open = false">{{ t('booking.keep') }}</BaseButton>
      <BaseButton variant="danger" :loading="busy" @click="confirm">{{ t('booking.confirmCancel') }}</BaseButton>
    </template>
  </BaseModal>
</template>
