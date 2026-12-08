<script setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { citiesApi, hotelsApi } from '@/api'
import { useRequest } from '@/composables/useRequest'
import { mapUrl } from '@/utils/map'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SkeletonCard from '@/components/ui/SkeletonCard.vue'
import HotelCard from '@/components/hotel/HotelCard.vue'
import NotFoundView from './NotFoundView.vue'

const props = defineProps({ slug: { type: String, required: true } })
const { t } = useI18n()

const { data: city, loading, error, notFound, run } = useRequest(() => citiesApi.get(props.slug))
const hotels = ref([])
const hotelsTotal = ref(0)
const loadingHotels = ref(true)

async function load() {
  run()
  loadingHotels.value = true
  try {
    const res = await hotelsApi.list({ city: props.slug, sort: 'rating', per_page: 8 })
    hotels.value = res.data
    hotelsTotal.value = res.meta.total
  } catch {
    hotels.value = []
  } finally {
    loadingHotels.value = false
  }
}

onMounted(load)
</script>

<template>
  <NotFoundView v-if="notFound" />
  <div v-else-if="error" class="container-page py-16"><ErrorState :message="error" @retry="load" /></div>
  <div v-else>
    <section class="relative overflow-hidden bg-brand-700 text-white">
      <div class="pointer-events-none absolute -top-32 -right-20 size-96 rounded-full bg-brand-500/40 blur-3xl" aria-hidden="true" />
      <div class="container-page relative py-14 sm:py-20">
        <RouterLink :to="{ name: 'home' }" class="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white">
          <AppIcon name="arrow-left" class="size-4" /> {{ t('nav.home') }}
        </RouterLink>
        <template v-if="city">
          <p class="mt-6 text-sm font-semibold tracking-wider text-white/60 uppercase">{{ city.country }}</p>
          <h1 class="mt-1 text-4xl font-bold tracking-tight sm:text-6xl">{{ city.name }}</h1>
          <p v-if="city.description" class="mt-4 max-w-2xl text-lg whitespace-pre-line text-white/75">{{ city.description }}</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <BaseButton variant="light" icon="plane" :to="{ name: 'flights', query: { to: city.slug } }">
              {{ t('city.flightsTo', { city: city.name }) }}
            </BaseButton>
            <a
              v-if="mapUrl(city.latitude, city.longitude)"
              :href="mapUrl(city.latitude, city.longitude, 12)"
              target="_blank"
              rel="noopener"
              class="inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-5 text-sm font-semibold ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25"
            >
              <AppIcon name="pin" class="size-4.5" /> {{ t('hotels.openMap') }}
            </a>
          </div>
        </template>
        <div v-else-if="loading" class="mt-6 space-y-3">
          <div class="h-4 w-24 animate-pulse rounded bg-white/20" />
          <div class="h-12 w-64 animate-pulse rounded bg-white/20" />
        </div>
      </div>
    </section>

    <section class="container-page mt-12">
      <SectionHeader v-if="city" :title="t('city.hotelsIn', { city: city.name })">
        <BaseButton
          v-if="hotelsTotal > hotels.length"
          variant="ghost"
          icon-right="arrow-right"
          :to="{ name: 'hotels', query: { city: props.slug } }"
        >
          {{ t('common.seeAll') }} ({{ hotelsTotal }})
        </BaseButton>
      </SectionHeader>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <template v-if="loadingHotels">
          <SkeletonCard v-for="n in 4" :key="n" />
        </template>
        <HotelCard v-for="hotel in hotels" :key="hotel.id" :hotel="hotel" />
      </div>
      <p v-if="!loadingHotels && !hotels.length" class="card p-8 text-center text-brand-950/60">{{ t('city.noHotels') }}</p>
    </section>
  </div>
</template>
