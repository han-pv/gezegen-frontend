<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

/** Score box like "4.6 Exceptional · 120 reviews" (ratings are 1-5). */
const props = defineProps({
  rating: { type: [Number, String], default: null },
  count: { type: Number, default: 0 },
  compact: { type: Boolean, default: false },
})

const { t } = useI18n()
const value = computed(() => (props.rating === null ? null : Number(props.rating)))
const hasRating = computed(() => Boolean(value.value && props.count))

const word = computed(() => {
  if (!hasRating.value) return t('hotels.ratingWord.none')
  if (value.value >= 4.5) return t('hotels.ratingWord.exceptional')
  if (value.value >= 4) return t('hotels.ratingWord.excellent')
  if (value.value >= 3) return t('hotels.ratingWord.good')
  return t('hotels.ratingWord.fair')
})
</script>

<template>
  <div class="inline-flex items-center gap-2">
    <span class="grid h-8 min-w-8 place-items-center rounded-lg rounded-bl-none bg-brand-600 px-1.5 text-sm font-bold text-white">
      {{ hasRating ? value.toFixed(1) : '–' }}
    </span>
    <span class="leading-tight">
      <span class="block text-sm font-semibold">{{ word }}</span>
      <span v-if="!props.compact" class="block text-xs text-brand-950/55">{{ t('hotels.reviews', props.count) }}</span>
    </span>
  </div>
</template>
