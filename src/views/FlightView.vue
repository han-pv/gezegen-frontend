<script setup>
import { computed, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { bookingsApi, flightsApi } from '@/api'
import { useAuth } from '@/stores/auth'
import { useForm } from '@/composables/useForm'
import { useFormat } from '@/composables/useFormat'
import { useRequest } from '@/composables/useRequest'
import { MAX_PASSENGERS, PAYMENT_TIMEOUT_MINUTES, emptyPassenger } from '@/utils/booking'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import FlightRoute from '@/components/flight/FlightRoute.vue'
import PassengerFields from '@/components/flight/PassengerFields.vue'

/** Flight details + "who is flying" form -> POST /bookings -> booking page (pay there). */
const props = defineProps({ id: { type: String, required: true } })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { user } = useAuth()
const { money, date } = useFormat()

const { data: flight, loading, error, notFound, run } = useRequest(() => flightsApi.get(props.id))
onMounted(run)

const startCount = Math.min(MAX_PASSENGERS, Math.max(1, Number(route.query.passengers) || 1))
const passengers = reactive(Array.from({ length: startCount }, emptyPassenger))
const booking = useForm()

const maxPassengers = computed(() => Math.min(MAX_PASSENGERS, flight.value?.seats_left ?? MAX_PASSENGERS))
const total = computed(() => (flight.value ? flight.value.price * passengers.length : 0))

function addPassenger() {
  if (passengers.length < maxPassengers.value) passengers.push(emptyPassenger())
}

function removePassenger(index) {
  passengers.splice(index, 1)
}

async function book() {
  const created = await booking.submit(() =>
    bookingsApi.create({ flight_id: flight.value.id, passengers: passengers.map((p) => ({ ...p })) }),
  )
  if (created) router.push({ name: 'booking', params: { code: created.code } })
}
</script>

<template>
  <div class="container-page py-8 sm:py-10">
    <EmptyState v-if="notFound" icon="plane" :title="t('flights.goneTitle')" :text="t('flights.goneText')">
      <BaseButton :to="{ name: 'flights' }" icon="search">{{ t('booking.searchAgain') }}</BaseButton>
    </EmptyState>
    <ErrorState v-else-if="error" :message="error" @retry="run" />
    <div v-else-if="loading && !flight" class="h-64 animate-pulse rounded-(--radius-card) bg-sand-200" />

    <template v-else-if="flight">
      <button type="button" class="mb-4 inline-flex items-center gap-1.5 text-sm text-brand-950/60 hover:text-brand-700" @click="router.back()">
        <AppIcon name="arrow-left" class="size-4" /> {{ t('common.back') }}
      </button>

      <div class="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div class="min-w-0 space-y-6">
          <!-- Flight -->
          <section class="card p-5 sm:p-6">
            <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h1 class="text-xl font-bold">
                {{ flight.from.city?.name }} <AppIcon name="arrow-right" class="inline size-5 text-brand-400" /> {{ flight.to.city?.name }}
              </h1>
              <span class="text-sm text-brand-950/55">
                {{ flight.airline }} · {{ t('flights.flightNo') }} {{ flight.flight_number }}
              </span>
            </div>
            <FlightRoute :flight="flight" show-date />
            <div class="mt-5 grid gap-3 border-t border-sand-200 pt-5 text-sm sm:grid-cols-2">
              <p><span class="text-brand-950/55">{{ t('flights.departure') }}:</span> {{ flight.from.name }}</p>
              <p><span class="text-brand-950/55">{{ t('flights.arrival') }}:</span> {{ flight.to.name }}</p>
            </div>
          </section>

          <!-- Passengers -->
          <section class="card p-5 sm:p-6">
            <h2 class="text-xl font-bold">{{ t('flights.bookTitle') }}</h2>
            <p class="mt-1 text-sm text-brand-950/55">{{ t('flights.maxPassengers', { n: MAX_PASSENGERS }) }}</p>

            <BaseAlert v-if="booking.error.value" class="mt-4">{{ booking.error.value }}</BaseAlert>

            <form id="booking-form" class="mt-5 space-y-6" @submit.prevent="book">
              <fieldset v-for="(passenger, i) in passengers" :key="i" class="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
                <legend class="sr-only">{{ t('flights.passenger', { n: i + 1 }) }}</legend>
                <div class="mb-3 flex items-center justify-between">
                  <p class="flex items-center gap-2 font-semibold">
                    <span class="grid size-7 place-items-center rounded-full bg-brand-600 text-xs text-white">{{ i + 1 }}</span>
                    {{ t('flights.passenger', { n: i + 1 }) }}
                  </p>
                  <button
                    v-if="passengers.length > 1"
                    type="button"
                    class="text-xs font-semibold text-red-700 hover:underline"
                    @click="removePassenger(i)"
                  >
                    {{ t('flights.remove') }}
                  </button>
                </div>
                <PassengerFields v-model="passengers[i]" :index="i" :errors="booking.errors.value" />
              </fieldset>

              <BaseButton v-if="passengers.length < maxPassengers" variant="secondary" icon="plus" @click="addPassenger">
                {{ t('flights.addPassenger') }}
              </BaseButton>
            </form>
          </section>
        </div>

        <!-- Summary -->
        <aside class="lg:sticky lg:top-24 lg:self-start">
          <div class="card p-5 sm:p-6">
            <h2 class="font-semibold">{{ t('flights.summary') }}</h2>
            <p class="mt-1 text-sm text-brand-950/55">
              {{ date(flight.departs_at, { weekday: 'long', day: 'numeric', month: 'long' }) }}
            </p>
            <div class="mt-4 flex justify-between text-sm">
              <span class="text-brand-950/60">{{ t('flights.ticketsTimes', { n: passengers.length, price: money(flight.price) }) }}</span>
              <span>{{ money(total) }}</span>
            </div>
            <div class="mt-3 flex items-end justify-between border-t border-sand-200 pt-3">
              <span class="font-semibold">{{ t('common.total') }}</span>
              <span class="text-2xl font-bold text-brand-700">{{ money(total) }}</span>
            </div>

            <BaseButton
              v-if="user"
              type="submit"
              form="booking-form"
              size="lg"
              block
              class="mt-5"
              :loading="booking.busy.value"
            >
              {{ t('flights.bookNow') }}
            </BaseButton>
            <BaseButton v-else size="lg" block class="mt-5" icon="user" :to="{ name: 'login', query: { redirect: route.fullPath } }">
              {{ t('flights.loginToBook') }}
            </BaseButton>

            <p class="mt-4 flex gap-2 text-xs text-brand-950/55">
              <AppIcon name="clock" class="size-4 shrink-0" /> {{ t('flights.holdNotice', { n: PAYMENT_TIMEOUT_MINUTES }) }}
            </p>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>
