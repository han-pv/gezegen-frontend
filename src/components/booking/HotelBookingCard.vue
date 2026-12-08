<script setup>
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'
import HotelImage from '@/components/hotel/HotelImage.vue'
import BookingStatusBadge from './BookingStatusBadge.vue'

/** One hotel stay in "My trips". */
const props = defineProps({ booking: { type: Object, required: true } })
const { t } = useI18n()
const { money, date } = useFormat()
const shortDate = (value) => date(value, { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <RouterLink
    :to="{ name: 'hotel-booking', params: { code: props.booking.code } }"
    class="card group flex flex-col gap-4 p-5 transition hover:shadow-xl sm:flex-row sm:items-center"
    :class="props.booking.status === 'cancelled' && 'opacity-75'"
  >
    <div class="size-14 shrink-0 overflow-hidden rounded-2xl">
      <HotelImage :src="props.booking.room?.image_url || props.booking.hotel?.cover_url" :alt="props.booking.hotel?.name" compact />
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-2">
        <h3 class="truncate text-lg font-semibold">{{ props.booking.hotel?.name }}</h3>
        <BookingStatusBadge :status="props.booking.status" />
      </div>
      <p class="mt-1 text-sm text-brand-950/60">
        {{ shortDate(props.booking.check_in) }} – {{ shortDate(props.booking.check_out) }}
        · {{ t('rooms.nights', props.booking.nights) }}
        · {{ props.booking.room?.name }} × {{ props.booking.rooms_count }}
        · {{ props.booking.hotel?.city?.name }}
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
