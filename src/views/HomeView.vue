<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { hotelsApi } from '@/api'
import { useCatalog } from '@/composables/useCatalog'
import { useChat } from '@/composables/useChat'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SkeletonCard from '@/components/ui/SkeletonCard.vue'
import SearchPanel from '@/components/search/SearchPanel.vue'
import CityCard from '@/components/city/CityCard.vue'
import HotelCard from '@/components/hotel/HotelCard.vue'

const { t } = useI18n()
const chat = useChat()
const { cities, loadCities } = useCatalog()

const topHotels = ref([])
const loadingHotels = ref(true)
const loadingCities = ref(true)

const popularCities = computed(() => cities.value.slice(0, 8))

const features = [
  { icon: 'star', title: 'home.why1Title', text: 'home.why1Text' },
  { icon: 'ticket', title: 'home.why2Title', text: 'home.why2Text' },
  { icon: 'shield', title: 'home.why3Title', text: 'home.why3Text' },
]

onMounted(async () => {
  loadCities()
    .catch(() => {})
    .finally(() => (loadingCities.value = false))

  try {
    topHotels.value = (await hotelsApi.list({ sort: 'rating', per_page: 8 })).data
  } catch {
    topHotels.value = []
  } finally {
    loadingHotels.value = false
  }
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden bg-brand-700 pb-32 text-white sm:pb-28">
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <div class="absolute -top-40 -right-32 size-[32rem] rounded-full bg-brand-500/40 blur-3xl" />
        <div class="absolute -bottom-48 -left-24 size-[28rem] rounded-full bg-brand-900/60 blur-3xl" />
        <svg class="absolute top-10 right-10 hidden size-72 text-white/10 lg:block" viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="60" stroke="currentColor" stroke-width="1.5" />
          <ellipse cx="100" cy="100" rx="98" ry="30" stroke="currentColor" stroke-width="1.5" transform="rotate(-20 100 100)" />
          <circle cx="100" cy="100" r="85" stroke="currentColor" stroke-dasharray="2 6" />
        </svg>
      </div>
      <div class="container-page relative pt-16 sm:pt-24">
        <p class="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
          <AppIcon name="sparkles" class="size-3.5" /> Gezegen
        </p>
        <h1 class="max-w-3xl text-4xl leading-tight font-bold tracking-tight sm:text-6xl">{{ t('home.heroTitle') }}</h1>
        <p class="mt-4 max-w-xl text-lg text-white/75">{{ t('home.heroSubtitle') }}</p>
      </div>
    </section>

    <div class="container-page relative z-10 -mt-24 sm:-mt-20">
      <SearchPanel />
    </div>

    <!-- Popular cities -->
    <section class="container-page mt-20">
      <SectionHeader :title="t('home.popularCities')" :subtitle="t('home.popularCitiesSub')" />
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <template v-if="loadingCities && !cities.length">
          <div v-for="n in 4" :key="n" class="aspect-[4/5] animate-pulse rounded-(--radius-card) bg-sand-200" />
        </template>
        <CityCard v-for="city in popularCities" :key="city.id" :city="city" />
      </div>
    </section>

    <!-- Top hotels -->
    <section class="container-page mt-20">
      <SectionHeader :title="t('home.topHotels')" :subtitle="t('home.topHotelsSub')">
        <BaseButton variant="ghost" icon-right="arrow-right" :to="{ name: 'hotels', query: { sort: 'rating' } }" class="hidden sm:inline-flex">
          {{ t('common.seeAll') }}
        </BaseButton>
      </SectionHeader>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <template v-if="loadingHotels">
          <SkeletonCard v-for="n in 4" :key="n" />
        </template>
        <HotelCard v-for="hotel in topHotels" :key="hotel.id" :hotel="hotel" />
      </div>
    </section>

    <!-- Why -->
    <section class="container-page mt-20">
      <h2 class="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">{{ t('home.whyTitle') }}</h2>
      <div class="grid gap-4 md:grid-cols-3">
        <div v-for="feature in features" :key="feature.icon" class="card p-6">
          <div class="mb-4 grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <AppIcon :name="feature.icon" class="size-6" />
          </div>
          <h3 class="font-semibold">{{ t(feature.title) }}</h3>
          <p class="mt-1 text-sm text-brand-950/60">{{ t(feature.text) }}</p>
        </div>
      </div>
    </section>

    <!-- AI assistant -->
    <section class="container-page mt-20">
      <div class="relative overflow-hidden rounded-[2rem] bg-brand-900 p-8 text-white sm:p-12">
        <div class="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
        <div class="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div class="max-w-xl">
            <h2 class="text-2xl font-bold sm:text-3xl">{{ t('home.aiTitle') }}</h2>
            <p class="mt-2 text-white/70">{{ t('home.aiText') }}</p>
          </div>
          <BaseButton variant="light" size="lg" icon="sparkles" @click="chat.open()">{{ t('home.aiButton') }}</BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>
