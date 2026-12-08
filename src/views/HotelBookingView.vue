<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { hotelBookingsApi } from '@/api'
import { useBookingPage } from '@/composables/useBookingPage'
import { useFormat } from '@/composables/useFormat'
import { CHECK_IN_TIME, CHECK_OUT_TIME } from '@/utils/booking'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import BookingStateBanner from '@/components/booking/BookingStateBanner.vue'
import BookingStatusBadge from '@/components/booking/BookingStatusBadge.vue'
import CancelBookingModal from '@/components/booking/CancelBookingModal.vue'
import PriceBreakdown from '@/components/booking/PriceBreakdown.vue'
import HotelImage from '@/components/hotel/HotelImage.vue'
import NotFoundView from './NotFoundView.vue'

/** A hotel booking: pay within 5 minutes, see the stay, cancel with the refund shown first. */
const props = defineProps({ code: { type: String, required: true } })

const { t } = useI18n()
const { money, date } = useFormat()
const { booking, loading, error, notFound, reload, payment, justPaid, cancelOpen, canCancel, pay, onCancelled } =
  useBookingPage(hotelBookingsApi, () => props.code)

const longDate = (value) => date(value, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

const priceRows = computed(() => [
  { label: t('hotelBooking.pricePerNight'), value: money(booking.value.price_per_night) },
  { label: t('hotelBooking.roomsNights'), value: `${booking.value.rooms_count} × ${booking.value.nights}` },
])

const hotelLink = computed(() => ({ name: 'hotel', params: { slug: booking.value.hotel.slug }, hash: '#rooms' }))
</script>

<template>
  <NotFoundView v-if="notFound" />
  <div v-else class="container-page max-w-4xl py-8 sm:py-10">
    <ErrorState v-if="error" :message="error" @retry="reload" />
    <div v-else-if="loading && !booking" class="h-80 animate-pulse rounded-(--radius-card) bg-sand-200" />

    <template v-else-if="booking">
      <RouterLink
        :to="{ name: 'my-bookings', query: { tab: 'hotels' } }"
        class="mb-4 inline-flex items-center gap-1.5 text-sm text-brand-950/60 hover:text-brand-700"
      >
        <AppIcon name="arrow-left" class="size-4" /> {{ t('nav.myTrips') }}
      </RouterLink>

      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm text-brand-950/55">{{ t('booking.code') }}</p>
          <h1 class="font-mono text-3xl font-bold tracking-wider">{{ booking.code }}</h1>
        </div>
        <BookingStatusBadge :status="booking.status" class="!px-3.5 !py-1.5 !text-sm" />
      </div>

      <BookingStateBanner
        class="mb-6"
        :booking="booking"
        :paying="payment.busy.value"
        :just-paid="justPaid"
        :confirmed-text="t('hotelBooking.confirmedText')"
        :again-to="hotelLink"
        :again-label="t('hotelBooking.searchAgain')"
        @pay="pay"
        @expired="reload"
      />
      <BaseAlert v-if="payment.error.value" class="mb-6">{{ payment.error.value }}</BaseAlert>

      <div class="grid gap-6 md:grid-cols-[1fr_18rem]">
        <div class="space-y-6">
          <!-- Hotel + room -->
          <RouterLink :to="{ name: 'hotel', params: { slug: booking.hotel.slug } }" class="card group flex overflow-hidden transition hover:shadow-xl">
            <div class="w-32 shrink-0 overflow-hidden sm:w-44">
              <HotelImage :src="booking.room.image_url || booking.hotel.cover_url" :alt="booking.hotel.name" />
            </div>
            <div class="min-w-0 p-5">
              <p class="text-lg font-semibold group-hover:text-brand-600">{{ booking.hotel.name }}</p>
              <p class="flex items-center gap-1.5 text-sm text-brand-950/60">
                <AppIcon name="pin" class="size-4 shrink-0" />
                <span class="truncate">{{ booking.hotel.address || booking.hotel.city?.name }}, {{ booking.hotel.city?.country }}</span>
              </p>
              <p class="mt-2 text-sm">
                <span class="font-medium">{{ booking.room.name }}</span> × {{ booking.rooms_count }}
                <span v-if="booking.room.beds" class="text-brand-950/55">· {{ booking.room.beds }}</span>
              </p>
            </div>
          </RouterLink>

          <!-- Stay -->
          <section class="card p-5 sm:p-6">
            <h2 class="mb-4 font-semibold">{{ t('hotelBooking.stay') }}</h2>
            <div class="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div>
                <p class="text-xs text-brand-950/55">{{ t('hotelBooking.checkIn') }}</p>
                <p class="text-lg font-semibold">{{ longDate(booking.check_in) }}</p>
                <p class="text-xs text-brand-950/55">{{ t('hotelBooking.fromTime', { time: CHECK_IN_TIME }) }}</p>
              </div>
              <span class="hidden rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 sm:block">
                {{ t('rooms.nights', booking.nights) }}
              </span>
              <div class="sm:text-right">
                <p class="text-xs text-brand-950/55">{{ t('hotelBooking.checkOut') }}</p>
                <p class="text-lg font-semibold">{{ longDate(booking.check_out) }}</p>
                <p class="text-xs text-brand-950/55">{{ t('hotelBooking.untilTime', { time: CHECK_OUT_TIME }) }}</p>
              </div>
            </div>
            <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-sand-200 pt-4 text-sm">
              <p><span class="text-brand-950/55">{{ t('hotelBooking.guest') }}:</span> {{ booking.guest_name }}</p>
              <p v-if="booking.guest_phone"><span class="text-brand-950/55">{{ t('rooms.guestPhone') }}:</span> {{ booking.guest_phone }}</p>
              <p>{{ t('hotelBooking.guestsCount', booking.guests_count) }}</p>
            </div>
          </section>
        </div>

        <aside class="space-y-4">
          <PriceBreakdown :booking="booking" :rows="priceRows" />
          <BaseButton v-if="canCancel" variant="secondary" block icon="x" @click="cancelOpen = true">
            {{ t('booking.cancel') }}
          </BaseButton>
        </aside>
      </div>

      <CancelBookingModal
        v-model:open="cancelOpen"
        :booking="booking"
        :cancel-request="hotelBookingsApi.cancel"
        fee-message-key="booking.cancelFeeHotel"
        @cancelled="onCancelled"
      />
    </template>
  </div>
</template>
