<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCatalog } from '@/composables/useCatalog'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'

/**
 * Hotel filters. v-model is { city, q, stars, min_rating } with strings ('' = no filter).
 * Every change is emitted right away; the page puts it into the URL.
 */
const filters = defineModel({ type: Object, required: true })
const emit = defineEmits(['clear'])

const { t } = useI18n()
const { cities, loadCities } = useCatalog()
onMounted(() => loadCities().catch(() => {}))

const cityOptions = computed(() => [
  { value: '', label: t('search.anyCity') },
  ...cities.value.map((city) => ({ value: city.slug, label: city.name })),
])

const ratings = ['', '3', '4', '4.5']

// The name box keeps its own text; it is applied on Enter or when the box loses focus.
const q = ref(filters.value.q)
watch(() => filters.value.q, (value) => (q.value = value))

function set(key, value) {
  filters.value = { ...filters.value, [key]: value }
}

const hasFilters = computed(() => Object.values(filters.value).some(Boolean))
</script>

<template>
  <div class="card space-y-6 p-5">
    <div class="flex items-center justify-between">
      <h2 class="font-semibold">{{ t('hotels.filters') }}</h2>
      <button v-if="hasFilters" type="button" class="text-xs font-semibold text-brand-600 hover:underline" @click="emit('clear')">
        {{ t('hotels.clear') }}
      </button>
    </div>

    <form @submit.prevent="set('q', q.trim())">
      <BaseInput
        v-model="q"
        :label="t('search.hotelName')"
        icon="search"
        maxlength="100"
        enterkeyhint="search"
        :placeholder="t('search.hotelNamePlaceholder')"
        @blur="q.trim() !== filters.q && set('q', q.trim())"
      />
    </form>

    <BaseSelect :model-value="filters.city" :label="t('hotels.city')" :options="cityOptions" icon="pin" @update:model-value="set('city', $event)" />

    <div>
      <span class="field-label">{{ t('hotels.stars') }}</span>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="n in ['', '5', '4', '3', '2', '1']"
          :key="n"
          type="button"
          class="flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium ring-1 transition"
          :class="filters.stars === n ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-sand-300 hover:ring-brand-300'"
          @click="set('stars', n)"
        >
          <template v-if="n">{{ n }} <AppIcon name="star" class="size-3.5 fill-current" /></template>
          <template v-else>{{ t('hotels.any') }}</template>
        </button>
      </div>
    </div>

    <div>
      <span class="field-label">{{ t('hotels.rating') }}</span>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="value in ratings"
          :key="value"
          type="button"
          class="h-9 rounded-lg px-3 text-sm font-medium ring-1 transition"
          :class="filters.min_rating === value ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-sand-300 hover:ring-brand-300'"
          @click="set('min_rating', value)"
        >
          {{ value ? t('hotels.ratingAtLeast', { n: value }) : t('hotels.any') }}
        </button>
      </div>
    </div>
  </div>
</template>
