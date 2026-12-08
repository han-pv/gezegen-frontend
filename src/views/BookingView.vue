<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { bookingsApi } from '@/api'
import { useBookingPage } from '@/composables/useBookingPage'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import BookingStateBanner from '@/components/booking/BookingStateBanner.vue'
import BookingStatusBadge from '@/components/booking/BookingStatusBadge.vue'
import CancelBookingModal from '@/components/booking/CancelBookingModal.vue'
import PriceBreakdown from '@/components/booking/PriceBreakdown.vue'
import FlightRoute from '@/components/flight/FlightRoute.vue'
import NotFoundView from './NotFoundView.vue'

/** A flight booking: pay within 5 minutes, see tickets, cancel with the refund shown first. */
const props = defineProps({ code: { type: String, required: true } })

const { t } = useI18n()
const { money } = useFormat()
const { booking, loading, error, notFound, reload, payment, justPaid, cancelOpen, canCancel, pay, onCancelled } =
  useBookingPage(bookingsApi, () => props.code)

const priceRows = computed(() => [
  { label: t('booking.pricePerPassenger'), value: money(booking.value.price_per_passenger) },
  { label: t('booking.passengers'), value: `× ${booking.value.passengers_count}` },
])
</script>

<template>
  <NotFoundView v-if="notFound" />
  <div v-else class="container-page max-w-4xl py-8 sm:py-10">
    <ErrorState v-if="error" :message="error" @retry="reload" />
    <div v-else-if="loading && !booking" class="h-80 animate-pulse rounded-(--radius-card) bg-sand-200" />

    <template v-else-if="booking">
      <RouterLink :to="{ name: 'my-bookings' }" class="mb-4 inline-flex items-center gap-1.5 text-sm text-brand-950/60 hover:text-brand-700">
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
        :confirmed-text="t('booking.confirmedText')"
        :again-to="{ name: 'flights' }"
        :again-label="t('booking.searchAgain')"
        @pay="pay"
        @expired="reload"
      />
      <BaseAlert v-if="payment.error.value" class="mb-6">{{ payment.error.value }}</BaseAlert>

      <div class="grid gap-6 md:grid-cols-[1fr_18rem]">
        <div class="space-y-6">
          <section class="card p-5 sm:p-6">
            <h2 class="mb-4 flex items-center justify-between font-semibold">
              {{ t('booking.trip') }}
              <span class="text-sm font-normal text-brand-950/55">{{ booking.flight.airline }} {{ booking.flight.flight_number }}</span>
            </h2>
            <FlightRoute :flight="booking.flight" show-date />
          </section>

          <section class="card p-5 sm:p-6">
            <h2 class="mb-4 font-semibold">{{ t('booking.passengers') }}</h2>
            <ul class="divide-y divide-sand-200">
              <li v-for="(passenger, i) in booking.passengers" :key="i" class="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span class="grid size-9 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">{{ i + 1 }}</span>
                <div class="min-w-0 flex-1">
                  <p class="truncate font-medium">{{ passenger.full_name }}</p>
                  <p class="text-xs text-brand-950/55">{{ passenger.passport_number }} · {{ passenger.birth_date }}</p>
                </div>
              </li>
            </ul>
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
        :cancel-request="bookingsApi.cancel"
        @cancelled="onCancelled"
      />
    </template>
  </div>
</template>
