<script setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { hotelBookingsApi } from '@/api'
import { useAuth } from '@/stores/auth'
import { useForm } from '@/composables/useForm'
import { useFormat } from '@/composables/useFormat'
import { CHECK_IN_TIME, CHECK_OUT_TIME, PAYMENT_TIMEOUT_MINUTES } from '@/utils/booking'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

/** Guest name + phone, a short summary, then POST /hotel-bookings -> the booking page (pay there). */
const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  hotel: { type: Object, required: true },
  room: { type: Object, default: null },
  stay: { type: Object, required: true }, // { check_in, check_out, guests, rooms }
})

const { t } = useI18n()
const router = useRouter()
const { user } = useAuth()
const { money, date } = useFormat()
const { form, errors, error, busy, submit } = useForm({ guest_name: '', guest_phone: '' })

watch(open, (value) => {
  if (!value) return
  form.guest_name ||= user.value?.name ?? ''
  form.guest_phone ||= user.value?.phone ?? ''
})

const fieldErrorKeys = ['guest_name', 'guest_phone']
const generalError = computed(() => (Object.keys(errors.value).some((k) => fieldErrorKeys.includes(k)) ? '' : error.value))

async function book() {
  const created = await submit(() =>
    hotelBookingsApi.create({
      room_id: props.room.id,
      check_in: props.stay.check_in,
      check_out: props.stay.check_out,
      rooms_count: props.stay.rooms,
      guests_count: props.stay.guests,
      guest_name: form.guest_name,
      guest_phone: form.guest_phone || null,
    }),
  )
  if (created) router.push({ name: 'hotel-booking', params: { code: created.code } })
}
</script>

<template>
  <BaseModal v-model:open="open" :title="t('rooms.reserveTitle')" size="lg">
    <div v-if="props.room" class="space-y-5">
      <div class="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
        <p class="font-semibold">{{ props.hotel.name }}</p>
        <p class="text-sm text-brand-950/60">{{ props.room.name }} × {{ props.stay.rooms }} · {{ t('hotelBooking.guestsCount', props.stay.guests) }}</p>
        <div class="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p class="text-xs text-brand-950/55">{{ t('hotelBooking.checkIn') }}</p>
            <p class="font-medium">{{ date(props.stay.check_in, { weekday: 'short', day: 'numeric', month: 'short' }) }}</p>
            <p class="text-xs text-brand-950/55">{{ t('hotelBooking.fromTime', { time: CHECK_IN_TIME }) }}</p>
          </div>
          <div>
            <p class="text-xs text-brand-950/55">{{ t('hotelBooking.checkOut') }}</p>
            <p class="font-medium">{{ date(props.stay.check_out, { weekday: 'short', day: 'numeric', month: 'short' }) }}</p>
            <p class="text-xs text-brand-950/55">{{ t('hotelBooking.untilTime', { time: CHECK_OUT_TIME }) }}</p>
          </div>
        </div>
        <div class="mt-3 flex items-end justify-between border-t border-sand-200 pt-3">
          <span class="text-sm text-brand-950/60">{{ t('rooms.nights', props.room.nights) }}</span>
          <span class="text-2xl font-bold text-brand-700">{{ money(props.room.stay_price) }}</span>
        </div>
      </div>

      <BaseAlert v-if="generalError">{{ generalError }}</BaseAlert>

      <form id="reserve-form" class="grid gap-4 sm:grid-cols-2" @submit.prevent="book">
        <BaseInput v-model="form.guest_name" :label="t('rooms.guestName')" :error="errors.guest_name" autocomplete="name" maxlength="255" required />
        <BaseInput
          v-model="form.guest_phone"
          type="tel"
          icon="phone"
          :label="`${t('rooms.guestPhone')} (${t('common.optional')})`"
          :error="errors.guest_phone"
          autocomplete="tel"
          maxlength="30"
        />
      </form>

      <p class="flex gap-2 text-xs text-brand-950/55">
        <AppIcon name="clock" class="size-4 shrink-0" /> {{ t('booking.holdNotice', { n: PAYMENT_TIMEOUT_MINUTES }) }}
      </p>
    </div>

    <template #footer>
      <BaseButton variant="secondary" @click="open = false">{{ t('common.cancel') }}</BaseButton>
      <BaseButton type="submit" form="reserve-form" :loading="busy">{{ t('rooms.book') }}</BaseButton>
    </template>
  </BaseModal>
</template>
