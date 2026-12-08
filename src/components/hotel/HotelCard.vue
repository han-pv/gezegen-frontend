<script setup>
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'
import RatingBadge from '@/components/ui/RatingBadge.vue'
import StarRating from '@/components/ui/StarRating.vue'
import HotelImage from './HotelImage.vue'

/** One hotel. layout "grid" = photo on top, "row" = photo on the left (search results). */
const props = defineProps({
  hotel: { type: Object, required: true },
  layout: { type: String, default: 'grid' },
})

const { t } = useI18n()
const { money } = useFormat()
</script>

<template>
  <RouterLink
    :to="{ name: 'hotel', params: { slug: props.hotel.slug } }"
    class="card group flex overflow-hidden transition hover:-translate-y-0.5 hover:shadow-xl"
    :class="props.layout === 'row' ? 'flex-col sm:flex-row' : 'flex-col'"
  >
    <div
      class="relative shrink-0 overflow-hidden"
      :class="props.layout === 'row' ? 'aspect-[16/10] sm:aspect-auto sm:w-72' : 'aspect-[4/3]'"
    >
      <HotelImage :src="props.hotel.cover_url" :alt="props.hotel.name" class="transition duration-500 group-hover:scale-105" />
    </div>

    <div class="flex flex-1 flex-col gap-2 p-4 sm:p-5">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <StarRating v-if="props.hotel.stars" :model-value="props.hotel.stars" size="size-3.5" />
          <h3 class="mt-1 truncate text-lg font-semibold group-hover:text-brand-600">{{ props.hotel.name }}</h3>
        </div>
      </div>

      <p v-if="props.hotel.city" class="flex items-center gap-1.5 text-sm text-brand-950/60">
        <AppIcon name="pin" class="size-4 shrink-0" />
        <span class="truncate">{{ props.hotel.city.name }}, {{ props.hotel.city.country }}</span>
      </p>

      <p v-if="props.layout === 'row' && props.hotel.description" class="line-clamp-2 text-sm text-brand-950/70">
        {{ props.hotel.description }}
      </p>

      <div class="mt-auto flex items-end justify-between gap-3 pt-3">
        <RatingBadge :rating="props.hotel.rating_avg" :count="props.hotel.reviews_count" />
        <div v-if="props.hotel.price_from" class="text-right">
          <p class="text-[11px] text-brand-950/55">{{ t('common.from') }}</p>
          <p class="leading-tight font-bold text-brand-700" :class="props.layout === 'row' ? 'text-xl' : 'text-lg'">
            {{ money(props.hotel.price_from) }}
          </p>
          <p class="text-[11px] text-brand-950/55">{{ t('hotels.perNight') }}</p>
        </div>
        <span
          v-else-if="props.layout === 'row'"
          class="hidden items-center gap-1 text-sm font-semibold text-brand-600 sm:inline-flex"
        >
          {{ t('hotels.view') }} <AppIcon name="arrow-right" class="size-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </div>
  </RouterLink>
</template>
