<script setup>
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'
import BookingStatusBadge from './BookingStatusBadge.vue'

/** One row in "My trips". */
const props = defineProps({ booking: { type: Object, required: true } })
const { t } = useI18n()
const { money, date, time } = useFormat()
</script>

<template>
  <RouterLink
    :to="{ name: 'booking', params: { code: props.booking.code } }"
    class="card group flex flex-col gap-4 p-5 transition hover:shadow-xl sm:flex-row sm:items-center"
    :class="props.booking.status === 'cancelled' && 'opacity-75'"
  >
    <div class="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
      <AppIcon name="plane" class="size-6" />
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-2">
        <h3 class="text-lg font-semibold">
          {{ props.booking.flight?.from?.city?.name }}
          <AppIcon name="arrow-right" class="inline size-4 text-brand-400" />
          {{ props.booking.flight?.to?.city?.name }}
        </h3>
        <BookingStatusBadge :status="props.booking.status" />
      </div>
      <p class="mt-1 text-sm text-brand-950/60">
        {{ date(props.booking.flight?.departs_at, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) }},
        {{ time(props.booking.flight?.departs_at) }}
        · {{ props.booking.flight?.airline }} {{ props.booking.flight?.flight_number }}
        · {{ t('booking.passengersCount', props.booking.passengers_count) }}
      </p>
      <p class="mt-1 font-mono text-xs tracking-wider text-brand-950/45">{{ props.booking.code }}</p>
    </div>

    <div class="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
      <p class="text-xl font-bold text-brand-700">{{ money(props.booking.total_price) }}</p>
      <span class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
        {{ t('booking.details') }} <AppIcon name="arrow-right" class="size-4 transition group-hover:translate-x-1" />
      </span>
    </div>
  </RouterLink>
</template>
