<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import AppIcon from '@/components/ui/AppIcon.vue'

/** Cities have no photo in the API, so each one gets its own calm gradient. */
const props = defineProps({ city: { type: Object, required: true } })
const { t } = useI18n()

const GRADIENTS = [
  'from-brand-500 to-brand-800',
  'from-brand-400 to-brand-700',
  'from-[#4f7f6f] to-brand-900',
  'from-[#6c8c8c] to-[#2b4f5a]',
  'from-[#3f6f7a] to-brand-950',
]
const gradient = computed(() => GRADIENTS[props.city.id % GRADIENTS.length])
</script>

<template>
  <RouterLink
    :to="{ name: 'city', params: { slug: props.city.slug } }"
    class="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-(--radius-card) bg-gradient-to-br p-5 text-white shadow-(--shadow-soft) transition hover:-translate-y-1 hover:shadow-xl"
    :class="gradient"
  >
    <span
      class="absolute -top-6 -right-4 text-[9rem] leading-none font-black text-white/10 transition group-hover:scale-110"
      aria-hidden="true"
    >
      {{ props.city.name.charAt(0) }}
    </span>
    <span class="relative text-xs font-medium tracking-wider text-white/70 uppercase">{{ props.city.country }}</span>
    <span class="relative mt-1 text-2xl font-bold">{{ props.city.name }}</span>
    <span class="relative mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white/85 group-hover:text-white">
      {{ t('city.explore') }} <AppIcon name="arrow-right" class="size-4 transition group-hover:translate-x-1" />
    </span>
  </RouterLink>
</template>
