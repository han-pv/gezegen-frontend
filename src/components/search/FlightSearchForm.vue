<script setup>
import { computed, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useCatalog } from '@/composables/useCatalog'
import { MAX_PASSENGERS, todayIso } from '@/utils/booking'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import AirportPicker from './AirportPicker.vue'

/** From / to / date / passengers -> /flights?from=IST&to=CDG&date=...&passengers=2 */
const props = defineProps({
  initial: { type: Object, default: () => ({}) },
})

const { t } = useI18n()
const router = useRouter()
const { airports, loadAirports } = useCatalog()

const form = reactive({
  from: props.initial.from ?? '',
  to: props.initial.to ?? '',
  date: props.initial.date ?? '',
  passengers: Number(props.initial.passengers ?? 1),
})

const passengerOptions = computed(() =>
  Array.from({ length: MAX_PASSENGERS }, (_, i) => ({ value: i + 1, label: String(i + 1) })),
)

onMounted(() => loadAirports().catch(() => {}))

function swap() {
  ;[form.from, form.to] = [form.to, form.from]
}

function submit() {
  const query = { passengers: form.passengers }
  if (form.from) query.from = form.from
  if (form.to) query.to = form.to
  if (form.date) query.date = form.date
  router.push({ name: 'flights', query })
}
</script>

<template>
  <form class="grid gap-3 md:grid-cols-[1fr_auto_1fr_10rem_7rem_auto] md:items-end" @submit.prevent="submit">
    <AirportPicker v-model="form.from" :label="t('search.from')" :airports="airports" />
    <button
      type="button"
      class="mx-auto -my-1 grid size-10 place-items-center rounded-full bg-sand-100 text-brand-600 transition hover:rotate-180 hover:bg-brand-50 md:mb-0.5"
      :aria-label="t('search.swap')"
      @click="swap"
    >
      <AppIcon name="swap" class="size-4.5" />
    </button>
    <AirportPicker v-model="form.to" :label="t('search.to')" :airports="airports" icon="pin" />
    <BaseInput v-model="form.date" type="date" :label="t('search.date')" :min="todayIso()" />
    <BaseSelect v-model.number="form.passengers" :label="t('search.passengers')" :options="passengerOptions" icon="users" />
    <BaseButton type="submit" icon="search" class="md:h-[42px]">{{ t('common.search') }}</BaseButton>
  </form>
</template>
