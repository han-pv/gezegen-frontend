<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { roomsApi } from '@/api'
import { useAuth } from '@/stores/auth'
import { useRequest } from '@/composables/useRequest'
import { MAX_NIGHTS, MAX_ROOMS, dayIso, nightsBetween } from '@/utils/booking'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import SkeletonCard from '@/components/ui/SkeletonCard.vue'
import ReserveRoomModal from './ReserveRoomModal.vue'
import RoomCard from './RoomCard.vue'
import StayPicker from './StayPicker.vue'

/**
 * "Choose your room" on the hotel page. The stay lives in the URL (?check_in=&check_out=&guests=&rooms=)
 * so a refresh or the login redirect keeps it.
 */
const props = defineProps({ hotel: { type: Object, required: true } })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const clamp = (value, min, max, fallback) => {
  const n = Number(value)
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback
}

const stay = computed({
  get: () => ({
    check_in: String(route.query.check_in ?? dayIso(1)),
    check_out: String(route.query.check_out ?? dayIso(3)),
    guests: clamp(route.query.guests, 1, 20, 2),
    rooms: clamp(route.query.rooms, 1, MAX_ROOMS, 1),
  }),
  set: (value) => router.replace({ query: { ...route.query, ...value } }),
})

const nights = computed(() => nightsBetween(stay.value.check_in, stay.value.check_out))
const validStay = computed(() => nights.value >= 1 && nights.value <= MAX_NIGHTS)

const { data: rooms, loading, error, run } = useRequest(
  () =>
    roomsApi.list(props.hotel.slug, validStay.value
      ? { check_in: stay.value.check_in, check_out: stay.value.check_out, rooms: stay.value.rooms }
      : {}),
  [],
)
watch(() => [stay.value.check_in, stay.value.check_out, stay.value.rooms], () => run(), { immediate: true })

const reserveOpen = ref(false)
const chosenRoom = ref(null)

function reserve(room) {
  if (!user.value) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  chosenRoom.value = room
  reserveOpen.value = true
}
</script>

<template>
  <section>
    <h2 class="mb-4 text-2xl font-bold tracking-tight">{{ t('rooms.title') }}</h2>

    <div class="card mb-4 p-4 sm:p-5">
      <StayPicker v-model="stay" />
      <p v-if="!validStay" class="mt-3 text-sm text-amber-700">{{ t('rooms.pickDates', { n: MAX_NIGHTS }) }}</p>
    </div>

    <BaseAlert v-if="error">{{ error }}</BaseAlert>

    <div v-else-if="loading && !rooms.length" class="space-y-3">
      <SkeletonCard v-for="n in 2" :key="n" :image="false" />
    </div>

    <p v-else-if="!rooms.length" class="card p-6 text-center text-brand-950/60">{{ t('rooms.empty') }}</p>

    <div v-else class="space-y-3 transition" :class="loading && 'opacity-50'">
      <RoomCard
        v-for="room in rooms"
        :key="room.id"
        :room="room"
        :guests="stay.guests"
        :rooms-wanted="stay.rooms"
        @reserve="reserve"
      />
    </div>

    <ReserveRoomModal v-model:open="reserveOpen" :hotel="props.hotel" :room="chosenRoom" :stay="stay" />
  </section>
</template>
