<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { hotelsApi } from '@/api'
import { useRequest } from '@/composables/useRequest'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import SkeletonCard from '@/components/ui/SkeletonCard.vue'
import HotelCard from '@/components/hotel/HotelCard.vue'
import HotelFilters from '@/components/hotel/HotelFilters.vue'

/** The URL is the single source of truth: /hotels?city=...&stars=...&sort=...&page=... */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const FILTER_KEYS = ['city', 'q', 'stars', 'min_rating']

const filters = computed({
  get: () => Object.fromEntries(FILTER_KEYS.map((key) => [key, String(route.query[key] ?? '')])),
  set: (value) => updateQuery({ ...value, page: undefined }),
})
const sort = computed({
  get: () => String(route.query.sort ?? 'name'),
  set: (value) => updateQuery({ sort: value === 'name' ? undefined : value, page: undefined }),
})

const sortOptions = computed(() => [
  { value: 'name', label: t('hotels.sortName') },
  { value: 'rating', label: t('hotels.sortRating') },
  { value: 'stars', label: t('hotels.sortStars') },
])

const showFilters = ref(false)

function updateQuery(changes) {
  const query = { ...route.query, ...changes }
  for (const key of Object.keys(query)) {
    if (query[key] === '' || query[key] === undefined) delete query[key]
  }
  router.push({ query })
}

const { data, loading, error, run } = useRequest(() => {
  const params = { ...route.query, per_page: 10 }
  return hotelsApi.list(params)
})

watch(() => route.query, () => run(), { immediate: true })

function goToPage(page) {
  updateQuery({ page })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="container-page py-8 sm:py-12">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">{{ t('hotels.title') }}</h1>
        <p v-if="data" class="mt-1 text-brand-950/60">{{ t('hotels.results', data.meta.total) }}</p>
      </div>
      <div class="flex items-end gap-2">
        <button
          type="button"
          class="flex h-[42px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold ring-1 ring-sand-300 lg:hidden"
          @click="showFilters = !showFilters"
        >
          <AppIcon name="menu" class="size-4.5" /> {{ t('hotels.filters') }}
        </button>
        <BaseSelect v-model="sort" :options="sortOptions" class="w-44" />
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <aside :class="showFilters ? 'block' : 'hidden lg:block'">
        <div class="lg:sticky lg:top-24">
          <HotelFilters v-model="filters" @clear="router.push({ query: {} })" />
        </div>
      </aside>

      <div>
        <ErrorState v-if="error" :message="error" @retry="run" />

        <div v-else-if="loading && !data" class="space-y-4">
          <SkeletonCard v-for="n in 4" :key="n" />
        </div>

        <template v-else-if="data">
          <EmptyState v-if="!data.data.length" icon="hotel" :title="t('hotels.empty')" :text="t('hotels.emptyText')" />
          <div v-else class="space-y-4 transition" :class="loading && 'opacity-50'">
            <HotelCard v-for="hotel in data.data" :key="hotel.id" :hotel="hotel" layout="row" />
          </div>
          <PaginationBar class="mt-8" :meta="data.meta" @change="goToPage" />
        </template>
      </div>
    </div>
  </div>
</template>
