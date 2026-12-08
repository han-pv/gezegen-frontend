<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import HotelImage from './HotelImage.vue'

/** Big photo + up to 4 small ones; "All photos" opens a viewer. */
const props = defineProps({
  cover: { type: String, default: null },
  images: { type: Array, default: () => [] }, // [{ id, url }]
  name: { type: String, default: '' },
})

const { t } = useI18n()
const photos = computed(() => {
  const urls = props.images.map((image) => image.url)
  if (props.cover && !urls.includes(props.cover)) urls.unshift(props.cover)
  return urls
})

const viewer = ref(false)
const current = ref(0)

function show(index) {
  current.value = index
  viewer.value = true
}

function step(delta) {
  current.value = (current.value + delta + photos.value.length) % photos.value.length
}
</script>

<template>
  <div class="relative grid h-72 gap-2 overflow-hidden rounded-(--radius-card) sm:h-96 md:grid-cols-4 md:grid-rows-2">
    <button
      type="button"
      class="relative overflow-hidden md:row-span-2"
      :class="photos.length > 1 ? 'md:col-span-2' : 'md:col-span-4'"
      @click="photos.length && show(0)"
    >
      <HotelImage :src="photos[0]" :alt="props.name" class="transition duration-500 hover:scale-105" />
    </button>
    <button
      v-for="(url, i) in photos.slice(1, 5)"
      :key="url"
      type="button"
      class="relative hidden overflow-hidden md:block"
      @click="show(i + 1)"
    >
      <HotelImage :src="url" :alt="props.name" class="transition duration-500 hover:scale-105" />
    </button>
    <button
      v-if="photos.length > 1"
      type="button"
      class="absolute right-4 bottom-4 flex items-center gap-2 rounded-xl bg-white/95 px-4 py-2 text-sm font-semibold shadow-lg backdrop-blur hover:bg-white"
      @click="show(0)"
    >
      <AppIcon name="image" class="size-4.5" /> {{ t('hotels.allPhotos') }} ({{ photos.length }})
    </button>
  </div>

  <BaseModal v-model:open="viewer" :title="`${props.name} · ${current + 1}/${photos.length}`" size="xl">
    <div class="relative overflow-hidden rounded-2xl bg-brand-950">
      <img :src="photos[current]" :alt="props.name" class="mx-auto max-h-[70vh] object-contain" />
      <template v-if="photos.length > 1">
        <button
          type="button"
          class="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow hover:bg-white"
          :aria-label="t('common.previous')"
          @click="step(-1)"
        >
          <AppIcon name="chevron-left" class="size-5" />
        </button>
        <button
          type="button"
          class="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow hover:bg-white"
          :aria-label="t('common.next')"
          @click="step(1)"
        >
          <AppIcon name="chevron-right" class="size-5" />
        </button>
      </template>
    </div>
    <div class="mt-3 flex gap-2 overflow-x-auto pb-1">
      <button
        v-for="(url, i) in photos"
        :key="url"
        type="button"
        class="h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition"
        :class="i === current ? 'ring-brand-600' : 'opacity-60 ring-transparent hover:opacity-100'"
        @click="current = i"
      >
        <img :src="url" alt="" class="size-full object-cover" />
      </button>
    </div>
  </BaseModal>
</template>
