<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import { STATUS } from '@/utils/booking'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PaymentCountdown from './PaymentCountdown.vue'

/**
 * The big box at the top of a booking page (flight or hotel):
 *   pending   -> countdown + "Pay" button
 *   confirmed -> "You are all set"
 *   cancelled -> reason (+ "search again" link when it timed out)
 */
const props = defineProps({
  booking: { type: Object, required: true },
  paying: { type: Boolean, default: false },
  justPaid: { type: Boolean, default: false },
  confirmedText: { type: String, required: true },
  againTo: { type: [String, Object], required: true },
  againLabel: { type: String, required: true },
})
const emit = defineEmits(['pay', 'expired'])

const { t } = useI18n()
const { money, dateTime } = useFormat()

const timedOut = computed(() => props.booking.status === STATUS.CANCELLED && props.booking.cancel_reason === 'payment_timeout')
</script>

<template>
  <div
    v-if="props.booking.status === STATUS.PENDING"
    class="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
  >
    <PaymentCountdown :expires-at="props.booking.expires_at" @expired="emit('expired')" />
    <div class="sm:text-right">
      <BaseButton size="lg" icon="check" :loading="props.paying" :disabled="!props.booking.can_pay" @click="emit('pay')">
        {{ t('booking.payNow', { amount: money(props.booking.total_price) }) }}
      </BaseButton>
      <p class="mt-2 text-xs text-brand-950/50">{{ t('booking.fakePayment') }}</p>
    </div>
  </div>

  <div v-else-if="props.booking.status === STATUS.CONFIRMED" class="card flex items-center gap-4 bg-brand-700 p-5 text-white sm:p-6">
    <span class="grid size-12 shrink-0 place-items-center rounded-full bg-white/15">
      <AppIcon name="check-circle" class="size-6" />
    </span>
    <div>
      <p class="text-lg font-semibold">{{ props.justPaid ? t('booking.confirmedTitle') : t('booking.status.confirmed') }}</p>
      <p class="text-sm text-white/75">
        {{ props.justPaid ? props.confirmedText : t('booking.paidAt', { date: dateTime(props.booking.paid_at) }) }}
      </p>
    </div>
  </div>

  <div v-else class="card p-5 sm:p-6">
    <div class="flex items-start gap-4">
      <span class="grid size-12 shrink-0 place-items-center rounded-full bg-sand-100 text-brand-950/60">
        <AppIcon :name="timedOut ? 'clock' : 'x'" class="size-6" />
      </span>
      <div class="flex-1">
        <p class="text-lg font-semibold">{{ timedOut ? t('booking.expiredTitle') : t('booking.status.cancelled') }}</p>
        <p class="text-sm text-brand-950/60">
          {{ timedOut ? t('booking.expiredText') : t(`booking.reason.${props.booking.cancel_reason}`) }}
          · {{ t('booking.cancelledOn', { date: dateTime(props.booking.cancelled_at) }) }}
        </p>
        <BaseButton v-if="timedOut" class="mt-4" variant="secondary" icon="search" :to="props.againTo">
          {{ props.againLabel }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>
