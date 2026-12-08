<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCountdown } from '@/composables/useCountdown'
import { PAYMENT_TIMEOUT_MINUTES } from '@/utils/booking'
import AppIcon from '@/components/ui/AppIcon.vue'

/** Ring timer for the payment window. Emits "expired" at 00:00. */
const props = defineProps({ expiresAt: { type: String, required: true } })
const emit = defineEmits(['expired'])

const { t } = useI18n()
const { secondsLeft, label } = useCountdown(() => props.expiresAt, () => emit('expired'))

const RADIUS = 44
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const progress = computed(() => Math.min(1, secondsLeft.value / (PAYMENT_TIMEOUT_MINUTES * 60)))
const urgent = computed(() => secondsLeft.value <= 60)
</script>

<template>
  <div class="flex items-center gap-4">
    <div class="relative size-24 shrink-0">
      <svg viewBox="0 0 100 100" class="size-full -rotate-90">
        <circle cx="50" cy="50" :r="RADIUS" fill="none" stroke-width="7" class="stroke-sand-200" />
        <circle
          cx="50"
          cy="50"
          :r="RADIUS"
          fill="none"
          stroke-width="7"
          stroke-linecap="round"
          :stroke-dasharray="CIRCUMFERENCE"
          :stroke-dashoffset="CIRCUMFERENCE * (1 - progress)"
          class="transition-[stroke-dashoffset] duration-1000 ease-linear"
          :class="urgent ? 'stroke-red-500' : 'stroke-brand-600'"
        />
      </svg>
      <span
        class="absolute inset-0 grid place-items-center text-xl font-bold tabular-nums"
        :class="urgent ? 'text-red-600' : 'text-brand-800'"
      >
        {{ label }}
      </span>
    </div>
    <div>
      <p class="flex items-center gap-1.5 font-semibold">
        <AppIcon name="clock" class="size-4.5 text-brand-500" /> {{ t('booking.timeLeft') }}
      </p>
      <p class="mt-1 text-sm text-brand-950/60">{{ t('booking.holdNotice', { n: PAYMENT_TIMEOUT_MINUTES }) }}</p>
    </div>
  </div>
</template>
