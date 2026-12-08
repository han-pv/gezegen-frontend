<script setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { bookingsApi, hotelBookingsApi } from '@/api'
import { useRequest } from '@/composables/useRequest'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import SkeletonCard from '@/components/ui/SkeletonCard.vue'
import BookingCard from '@/components/booking/BookingCard.vue'
import HotelBookingCard from '@/components/booking/HotelBookingCard.vue'

/** My trips: /my/bookings?tab=flights|hotels&page=2 */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const TABS = {
  flights: {
    label: 'booking.tabFlights',
    icon: 'plane',
    load: (page) => bookingsApi.list(page),
    card: BookingCard,
    empty: { icon: 'ticket', title: 'booking.myEmpty', text: 'booking.myEmptyText', button: 'booking.findFlights', to: { name: 'flights' } },
  },
  hotels: {
    label: 'booking.tabHotels',
    icon: 'hotel',
    load: (page) => hotelBookingsApi.list(page),
    card: HotelBookingCard,
    empty: { icon: 'hotel', title: 'booking.myEmptyHotels', text: 'booking.myEmptyHotelsText', button: 'booking.findHotels', to: { name: 'hotels' } },
  },
}

const tab = computed(() => (route.query.tab === 'hotels' ? 'hotels' : 'flights'))
const current = computed(() => TABS[tab.value])

const { data, loading, error, run } = useRequest(() => current.value.load(Number(route.query.page) || 1))
watch(() => [route.query.tab, route.query.page], () => run(), { immediate: true })

function goToPage(page) {
  router.push({ query: { ...route.query, page } })
}

function switchTab(key) {
  if (key !== tab.value) {
    data.value = null
    router.push({ query: key === 'flights' ? {} : { tab: key } })
  }
}
</script>

<template>
  <div class="container-page max-w-4xl py-8 sm:py-12">
    <h1 class="text-3xl font-bold tracking-tight">{{ t('booking.myTitle') }}</h1>
    <p class="mt-1 mb-6 text-brand-950/60">{{ t('booking.mySubtitle') }}</p>

    <div class="mb-6 inline-flex rounded-xl bg-white p-1 shadow-(--shadow-soft)" role="tablist">
      <button
        v-for="(item, key) in TABS"
        :key="key"
        type="button"
        role="tab"
        :aria-selected="tab === key"
        class="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition"
        :class="tab === key ? 'bg-brand-600 text-white' : 'text-brand-800 hover:bg-sand-100'"
        @click="switchTab(key)"
      >
        <AppIcon :name="item.icon" class="size-4.5" /> {{ t(item.label) }}
      </button>
    </div>

    <ErrorState v-if="error" :message="error" @retry="run" />
    <div v-else-if="loading && !data" class="space-y-4">
      <SkeletonCard v-for="n in 3" :key="n" :image="false" />
    </div>
    <template v-else-if="data">
      <EmptyState v-if="!data.data.length" :icon="current.empty.icon" :title="t(current.empty.title)" :text="t(current.empty.text)">
        <BaseButton :to="current.empty.to" :icon="current.icon">{{ t(current.empty.button) }}</BaseButton>
      </EmptyState>
      <div v-else class="space-y-4 transition" :class="loading && 'opacity-50'">
        <component :is="current.card" v-for="booking in data.data" :key="booking.code" :booking="booking" />
      </div>
      <PaginationBar class="mt-8" :meta="data.meta" @change="goToPage" />
    </template>
  </div>
</template>
