<script setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { flightsApi } from '@/api'
import { useRequest } from '@/composables/useRequest'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import SkeletonCard from '@/components/ui/SkeletonCard.vue'
import FlightSearchForm from '@/components/search/FlightSearchForm.vue'
import FlightCard from '@/components/flight/FlightCard.vue'

/** /flights?from=IST&to=CDG&date=2026-12-24&passengers=2&sort=price&page=2 */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const passengers = computed(() => Number(route.query.passengers ?? 1) || 1)
const sort = computed(() => (route.query.sort === 'price' ? 'price' : 'departure'))

const { data, loading, error, run } = useRequest(() => flightsApi.search({ ...route.query, per_page: 10 }))
watch(() => route.query, () => run(), { immediate: true })

function setSort(value) {
  router.push({ query: { ...route.query, sort: value === 'departure' ? undefined : value, page: undefined } })
}

function goToPage(page) {
  router.push({ query: { ...route.query, page } })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div>
    <section class="bg-brand-700 pt-8 pb-20">
      <div class="container-page">
        <h1 class="text-3xl font-bold tracking-tight text-white">{{ t('flights.title') }}</h1>
      </div>
    </section>

    <div class="container-page -mt-14">
      <div class="card p-4 sm:p-5">
        <!-- :key re-creates the form when the URL changes (back/forward buttons) -->
        <FlightSearchForm :key="route.fullPath" :initial="route.query" />
      </div>

      <div class="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p class="text-brand-950/60">
          <template v-if="data">{{ t('flights.results', data.meta.total) }}</template>
        </p>
        <div class="flex rounded-xl bg-white p-1 shadow-(--shadow-soft)">
          <button
            v-for="option in ['departure', 'price']"
            :key="option"
            type="button"
            class="rounded-lg px-4 py-2 text-sm font-semibold transition"
            :class="sort === option ? 'bg-brand-600 text-white' : 'text-brand-800 hover:bg-sand-100'"
            @click="setSort(option)"
          >
            {{ option === 'price' ? t('flights.sortPrice') : t('flights.sortDeparture') }}
          </button>
        </div>
      </div>

      <div class="mt-4">
        <ErrorState v-if="error" :message="error" @retry="run" />
        <div v-else-if="loading && !data" class="space-y-4">
          <SkeletonCard v-for="n in 3" :key="n" :image="false" />
        </div>
        <template v-else-if="data">
          <EmptyState v-if="!data.data.length" icon="plane" :title="t('flights.empty')" :text="t('flights.emptyText')" />
          <div v-else class="space-y-4 transition" :class="loading && 'opacity-50'">
            <FlightCard v-for="flight in data.data" :key="flight.id" :flight="flight" :passengers="passengers" />
          </div>
          <PaginationBar class="mt-8" :meta="data.meta" @change="goToPage" />
        </template>
      </div>
    </div>
  </div>
</template>
