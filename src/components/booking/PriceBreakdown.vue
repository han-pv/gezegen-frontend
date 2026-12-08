<script setup>
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'

/**
 * Payment box of a booking: the rows you pass, the total, and (after a cancellation) fee + refund.
 * rows: [{ label, value }]
 */
const props = defineProps({
  booking: { type: Object, required: true },
  rows: { type: Array, default: () => [] },
})

const { t } = useI18n()
const { money } = useFormat()
</script>

<template>
  <section class="card p-5">
    <h2 class="mb-3 font-semibold">{{ t('booking.payment') }}</h2>
    <dl class="space-y-2 text-sm">
      <div v-for="row in props.rows" :key="row.label" class="flex justify-between gap-3">
        <dt class="text-brand-950/60">{{ row.label }}</dt>
        <dd class="text-right">{{ row.value }}</dd>
      </div>
      <div class="flex justify-between border-t border-sand-200 pt-2 text-base font-semibold">
        <dt>{{ t('common.total') }}</dt>
        <dd class="text-brand-700">{{ money(props.booking.total_price) }}</dd>
      </div>
      <template v-if="props.booking.refund_amount !== null">
        <div v-if="props.booking.cancellation_fee" class="flex justify-between text-red-700">
          <dt>{{ t('booking.fee') }}</dt>
          <dd>− {{ money(props.booking.cancellation_fee) }}</dd>
        </div>
        <div class="flex justify-between font-semibold text-brand-700">
          <dt>{{ t('booking.refund') }}</dt>
          <dd>{{ money(props.booking.refund_amount) }}</dd>
        </div>
        <p v-if="props.booking.refund_status === 'paid'" class="flex items-center gap-1 text-xs text-brand-600">
          <AppIcon name="check" class="size-3.5" /> {{ t('booking.refundPaid') }}
        </p>
      </template>
    </dl>
  </section>
</template>
