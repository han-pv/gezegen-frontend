<script setup>
import { computed, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useCatalog } from '@/composables/useCatalog'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'

/** City + hotel name -> /hotels?city=...&q=... */
const props = defineProps({
  initial: { type: Object, default: () => ({}) },
})

const { t } = useI18n()
const router = useRouter()
const { cities, loadCities } = useCatalog()

const form = reactive({ city: props.initial.city ?? '', q: props.initial.q ?? '' })

const cityOptions = computed(() => [
  { value: '', label: t('search.anyCity') },
  ...cities.value.map((city) => ({ value: city.slug, label: `${city.name}, ${city.country}` })),
])

onMounted(() => loadCities().catch(() => {}))

function submit() {
  const query = {}
  if (form.city) query.city = form.city
  if (form.q.trim()) query.q = form.q.trim()
  router.push({ name: 'hotels', query })
}
</script>

<template>
  <form class="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end" @submit.prevent="submit">
    <BaseSelect v-model="form.city" :label="t('search.destination')" :options="cityOptions" icon="pin" />
    <BaseInput
      v-model="form.q"
      :label="t('search.hotelName')"
      :placeholder="t('search.hotelNamePlaceholder')"
      icon="hotel"
      maxlength="100"
    />
    <BaseButton type="submit" icon="search" class="md:h-[42px]">{{ t('common.search') }}</BaseButton>
  </form>
</template>
