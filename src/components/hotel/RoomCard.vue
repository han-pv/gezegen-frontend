<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import HotelImage from './HotelImage.vue'

/**
 * One room type with the price of the chosen stay.
 * room comes from GET /hotels/{slug}/rooms (with rooms_left / nights / stay_price when dates were sent).
 */
const props = defineProps({
  room: { type: Object, required: true },
  guests: { type: Number, required: true },
  roomsWanted: { type: Number, required: true },
})
const emit = defineEmits(['reserve'])

const { t } = useI18n()
const { money } = useFormat()

const hasStay = computed(() => props.room.rooms_left !== undefined)
const soldOut = computed(() => hasStay.value && props.room.rooms_left < props.roomsWanted)
const tooManyGuests = computed(() => props.guests > props.room.max_guests * props.roomsWanted)
const fewLeft = computed(() => hasStay.value && props.room.rooms_left > 0 && props.room.rooms_left <= 3)
</script>

<template>
  <article class="card flex flex-col overflow-hidden sm:flex-row">
    <div class="aspect-[16/10] shrink-0 overflow-hidden sm:aspect-auto sm:w-56">
      <HotelImage :src="props.room.image_url" :alt="props.room.name" />
    </div>

    <div class="flex flex-1 flex-col gap-2 p-5">
      <h3 class="text-lg font-semibold">{{ props.room.name }}</h3>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-950/65">
        <li class="flex items-center gap-1.5"><AppIcon name="users" class="size-4" /> {{ t('rooms.maxGuests', { n: props.room.max_guests }) }}</li>
        <li v-if="props.room.beds" class="flex items-center gap-1.5"><AppIcon name="hotel" class="size-4" /> {{ props.room.beds }}</li>
        <li v-if="props.room.size_m2">{{ t('rooms.size', { n: props.room.size_m2 }) }}</li>
      </ul>
      <p v-if="props.room.description" class="line-clamp-2 text-sm text-brand-950/70">{{ props.room.description }}</p>
      <p v-if="fewLeft && !soldOut" class="text-xs font-semibold text-amber-700">{{ t('rooms.left', props.room.rooms_left) }}</p>
    </div>

    <div
      class="flex items-center justify-between gap-4 border-t border-dashed border-sand-300 p-5 sm:w-60 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:border-l"
    >
      <div class="sm:text-right">
        <template v-if="hasStay">
          <p class="text-2xl font-bold text-brand-700">{{ money(props.room.stay_price) }}</p>
          <p class="text-xs text-brand-950/55">
            {{ t('rooms.stayFor', { nights: t('rooms.nights', props.room.nights), rooms: t('rooms.roomsCount', props.roomsWanted) }) }}
          </p>
        </template>
        <template v-else>
          <p class="text-2xl font-bold text-brand-700">{{ money(props.room.price_per_night) }}</p>
          <p class="text-xs text-brand-950/55">{{ t('hotels.perNight') }}</p>
        </template>
      </div>

      <p v-if="soldOut" class="text-sm font-semibold text-red-700">{{ t('rooms.soldOut') }}</p>
      <p v-else-if="tooManyGuests" class="max-w-40 text-right text-xs font-semibold text-amber-700">{{ t('rooms.tooManyGuests') }}</p>
      <BaseButton v-else :disabled="!hasStay" @click="emit('reserve', props.room)">{{ t('rooms.reserve') }}</BaseButton>
    </div>
  </article>
</template>
