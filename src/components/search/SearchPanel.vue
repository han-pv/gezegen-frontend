<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppIcon from '@/components/ui/AppIcon.vue'
import FlightSearchForm from './FlightSearchForm.vue'
import HotelSearchForm from './HotelSearchForm.vue'

/** The big search card on the home page, with Hotels / Flights tabs. */
const props = defineProps({ tab: { type: String, default: 'hotels' } })

const { t } = useI18n()
const active = ref(props.tab)
const tabs = [
  { key: 'hotels', label: 'search.tabHotels', icon: 'hotel' },
  { key: 'flights', label: 'search.tabFlights', icon: 'plane' },
]
</script>

<template>
  <div class="card p-2 sm:p-3">
    <div class="flex gap-1 p-1" role="tablist">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        role="tab"
        :aria-selected="active === tab.key"
        class="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
        :class="active === tab.key ? 'bg-brand-600 text-white shadow-sm' : 'text-brand-800 hover:bg-sand-100'"
        @click="active = tab.key"
      >
        <AppIcon :name="tab.icon" class="size-4.5" />
        {{ t(tab.label) }}
      </button>
    </div>
    <div class="p-3 pt-4">
      <HotelSearchForm v-if="active === 'hotels'" />
      <FlightSearchForm v-else />
    </div>
  </div>
</template>
