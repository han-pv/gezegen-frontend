<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import FlightRoute from './FlightRoute.vue'

/** One search result. "passengers" is passed on to the booking page. */
const props = defineProps({
  flight: { type: Object, required: true },
  passengers: { type: Number, default: 1 },
})

const { t } = useI18n()
const { money, date } = useFormat()

const link = computed(() => ({
  name: 'flight',
  params: { id: props.flight.id },
  query: { passengers: props.passengers },
}))
const fewSeats = computed(() => props.flight.seats_left <= 5)
</script>

<template>
  <article class="card flex flex-col overflow-hidden transition hover:shadow-xl md:flex-row">
    <div class="flex-1 p-5">
      <div class="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span class="flex items-center gap-2 font-semibold">
          <span class="grid size-7 place-items-center rounded-lg bg-brand-50 text-brand-600">
            <AppIcon name="plane" class="size-4" />
          </span>
          {{ props.flight.airline }}
        </span>
        <span class="text-brand-950/50">{{ props.flight.flight_number }}</span>
        <span class="text-brand-950/50">· {{ date(props.flight.departs_at, { weekday: 'short', day: 'numeric', month: 'short' }) }}</span>
      </div>
      <FlightRoute :flight="props.flight" />
    </div>

    <div
      class="flex items-center justify-between gap-4 border-t border-dashed border-sand-300 p-5 md:w-56 md:flex-col md:items-end md:justify-center md:border-t-0 md:border-l"
    >
      <div class="md:text-right">
        <p class="text-2xl font-bold text-brand-700">{{ money(props.flight.price) }}</p>
        <p class="text-xs text-brand-950/55">{{ t('flights.perPassenger') }}</p>
        <p v-if="fewSeats" class="mt-1 text-xs font-semibold text-amber-700">
          {{ t('flights.seatsLeft', props.flight.seats_left) }}
        </p>
      </div>
      <BaseButton :to="link" icon-right="arrow-right">{{ t('flights.select') }}</BaseButton>
    </div>
  </article>
</template>
