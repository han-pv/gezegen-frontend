<script setup>
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'

/** "09:30 IST ——✈—— 12:45 CDG" with duration. */
const props = defineProps({
  flight: { type: Object, required: true },
  showDate: { type: Boolean, default: false },
})

const { t } = useI18n()
const { time, date, duration } = useFormat()
</script>

<template>
  <div class="flex items-center gap-3 sm:gap-5">
    <div class="text-left">
      <p class="text-2xl font-bold tabular-nums">{{ time(props.flight.departs_at) }}</p>
      <p class="text-sm font-semibold text-brand-700">{{ props.flight.from?.code }}</p>
      <p class="max-w-28 truncate text-xs text-brand-950/55">
        {{ props.showDate ? date(props.flight.departs_at) : props.flight.from?.city?.name }}
      </p>
    </div>

    <div class="flex flex-1 flex-col items-center gap-1 text-xs text-brand-950/55">
      <span>{{ duration(props.flight.duration_minutes) }}</span>
      <div class="relative flex w-full items-center">
        <span class="size-2 rounded-full border-2 border-brand-400" />
        <span class="h-px flex-1 border-t border-dashed border-brand-300" />
        <AppIcon name="plane" class="size-4.5 rotate-45 text-brand-600" />
        <span class="h-px flex-1 border-t border-dashed border-brand-300" />
        <span class="size-2 rounded-full bg-brand-400" />
      </div>
      <span class="font-medium text-brand-600">{{ t('flights.direct') }}</span>
    </div>

    <div class="text-right">
      <p class="text-2xl font-bold tabular-nums">{{ time(props.flight.arrives_at) }}</p>
      <p class="text-sm font-semibold text-brand-700">{{ props.flight.to?.code }}</p>
      <p class="ml-auto max-w-28 truncate text-xs text-brand-950/55">
        {{ props.showDate ? date(props.flight.arrives_at) : props.flight.to?.city?.name }}
      </p>
    </div>
  </div>
</template>
