<script setup>
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { hotelsApi } from '@/api'
import { useFormat } from '@/composables/useFormat'
import { useRequest } from '@/composables/useRequest'
import { mapUrl } from '@/utils/map'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import RatingBadge from '@/components/ui/RatingBadge.vue'
import StarRating from '@/components/ui/StarRating.vue'
import HotelGallery from '@/components/hotel/HotelGallery.vue'
import ReviewList from '@/components/hotel/ReviewList.vue'
import RoomsSection from '@/components/hotel/RoomsSection.vue'
import NotFoundView from './NotFoundView.vue'

const props = defineProps({ slug: { type: String, required: true } })
const { t } = useI18n()
const { money } = useFormat()

const { data: hotel, loading, error, notFound, run } = useRequest(() => hotelsApi.get(props.slug))
onMounted(run)

function scrollToRooms() {
  document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })
}

/** After a review is added/changed the average rating changes: reload quietly. */
async function refreshRating() {
  try {
    const fresh = await hotelsApi.get(props.slug)
    hotel.value = { ...hotel.value, rating_avg: fresh.rating_avg, reviews_count: fresh.reviews_count }
  } catch {
    /* keep the old numbers */
  }
}
</script>

<template>
  <NotFoundView v-if="notFound" />
  <div v-else class="container-page py-8 sm:py-10">
    <ErrorState v-if="error" :message="error" @retry="run" />

    <div v-else-if="loading && !hotel" class="animate-pulse space-y-6">
      <div class="h-8 w-1/3 rounded bg-sand-200" />
      <div class="h-96 rounded-(--radius-card) bg-sand-200" />
    </div>

    <template v-else-if="hotel">
      <!-- Breadcrumb -->
      <nav class="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-brand-950/55">
        <RouterLink :to="{ name: 'hotels' }" class="hover:text-brand-700">{{ t('nav.hotels') }}</RouterLink>
        <AppIcon name="chevron-right" class="size-3.5" />
        <RouterLink :to="{ name: 'city', params: { slug: hotel.city.slug } }" class="hover:text-brand-700">
          {{ hotel.city.name }}
        </RouterLink>
        <AppIcon name="chevron-right" class="size-3.5" />
        <span class="text-brand-950">{{ hotel.name }}</span>
      </nav>

      <!-- Title -->
      <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <StarRating v-if="hotel.stars" :model-value="hotel.stars" />
            <span v-if="hotel.stars" class="text-xs text-brand-950/50">{{ t('hotels.starsLabel', { n: hotel.stars }) }}</span>
          </div>
          <h1 class="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{{ hotel.name }}</h1>
          <p class="mt-2 flex items-center gap-1.5 text-brand-950/60">
            <AppIcon name="pin" class="size-4.5 shrink-0" />
            {{ hotel.address || hotel.city.name }}, {{ hotel.city.country }}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-4">
          <a href="#reviews" class="rounded-xl transition hover:opacity-80">
            <RatingBadge :rating="hotel.rating_avg" :count="hotel.reviews_count" />
          </a>
          <div v-if="hotel.price_from" class="text-right">
            <p class="text-xs text-brand-950/55">{{ t('common.from') }}</p>
            <p class="text-xl leading-tight font-bold text-brand-700">{{ money(hotel.price_from) }}</p>
            <p class="text-xs text-brand-950/55">{{ t('hotels.perNight') }}</p>
          </div>
          <BaseButton v-if="hotel.price_from" icon-right="arrow-right" @click="scrollToRooms">{{ t('rooms.reserve') }}</BaseButton>
        </div>
      </div>

      <HotelGallery :cover="hotel.cover_url" :images="hotel.images" :name="hotel.name" />

      <div class="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div class="min-w-0 space-y-12">
          <section v-if="hotel.description">
            <h2 class="mb-3 text-2xl font-bold tracking-tight">{{ t('hotels.about') }}</h2>
            <p class="leading-relaxed whitespace-pre-line text-brand-950/80">{{ hotel.description }}</p>
          </section>

          <RoomsSection id="rooms" class="scroll-mt-24" :hotel="hotel" />

          <ReviewList id="reviews" class="scroll-mt-24" :hotel-slug="hotel.slug" @changed="refreshRating" />
        </div>

        <aside class="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div class="card space-y-4 p-5">
            <h2 class="font-semibold">{{ t('hotels.contact') }}</h2>
            <dl class="space-y-3 text-sm">
              <div v-if="hotel.address" class="flex gap-3">
                <AppIcon name="pin" class="size-4.5 shrink-0 text-brand-500" />
                <dd>{{ hotel.address }}</dd>
              </div>
              <div v-if="hotel.phone" class="flex gap-3">
                <AppIcon name="phone" class="size-4.5 shrink-0 text-brand-500" />
                <dd><a :href="`tel:${hotel.phone}`" class="hover:text-brand-600">{{ hotel.phone }}</a></dd>
              </div>
              <div v-if="hotel.email" class="flex gap-3">
                <AppIcon name="mail" class="size-4.5 shrink-0 text-brand-500" />
                <dd class="min-w-0 truncate">
                  <a :href="`mailto:${hotel.email}`" class="hover:text-brand-600">{{ hotel.email }}</a>
                </dd>
              </div>
            </dl>
            <a
              v-if="mapUrl(hotel.latitude, hotel.longitude)"
              :href="mapUrl(hotel.latitude, hotel.longitude)"
              target="_blank"
              rel="noopener"
              class="flex h-11 items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-brand-800 ring-1 ring-sand-300 transition hover:bg-sand-50"
            >
              <AppIcon name="globe" class="size-4.5" /> {{ t('hotels.openMap') }}
            </a>
          </div>

          <div class="card bg-brand-700 p-5 text-white">
            <AppIcon name="plane" class="size-7 text-white/80" />
            <p class="mt-3 font-semibold">{{ t('hotels.flightsHere', { city: hotel.city.name }) }}</p>
            <BaseButton variant="light" class="mt-4" block icon-right="arrow-right" :to="{ name: 'flights', query: { to: hotel.city.slug } }">
              {{ t('nav.flights') }}
            </BaseButton>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>
