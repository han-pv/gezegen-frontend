<script setup>
import { computed, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AppIcon from '@/components/ui/AppIcon.vue'
import { useClickOutside } from '@/composables/useClickOutside'

/**
 * Type-to-filter airport picker. v-model is the airport code ("IST") or '' for "anywhere".
 * airports: [{ id, name, code, city: { name, country } }]
 */
const model = defineModel({ type: String, default: '' })
const props = defineProps({
  label: { type: String, required: true },
  airports: { type: Array, default: () => [] },
  icon: { type: String, default: 'plane' },
})

const { t } = useI18n()
const id = useId()
const root = ref(null)
const open = ref(false)
const query = ref('')

const selected = computed(() => props.airports.find((a) => a.code === model.value) ?? null)
const display = (airport) => (airport ? `${airport.city?.name ?? airport.name} (${airport.code})` : '')

watch(selected, (airport) => (query.value = display(airport)), { immediate: true })

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q || q === display(selected.value).toLowerCase()) return props.airports
  return props.airports.filter((a) =>
    [a.name, a.code, a.city?.name, a.city?.country].some((text) => text?.toLowerCase().includes(q)),
  )
})

function choose(airport) {
  model.value = airport?.code ?? ''
  query.value = display(airport)
  open.value = false
}

function close() {
  open.value = false
  query.value = display(selected.value) // undo half-typed text
}

useClickOutside(root, close)
</script>

<template>
  <div ref="root" class="relative">
    <label :for="id" class="field-label">{{ props.label }}</label>
    <div class="relative">
      <AppIcon :name="props.icon" class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-brand-400" />
      <input
        :id="id"
        v-model="query"
        type="text"
        autocomplete="off"
        class="field-input pl-10"
        :placeholder="t('search.airportPlaceholder')"
        @focus="($event.target.select(), (open = true))"
        @input="open = true"
        @keydown.esc="close"
        @keydown.enter.prevent="filtered[0] && choose(filtered[0])"
      />
    </div>
    <ul
      v-if="open"
      class="card absolute right-0 left-0 z-30 mt-2 max-h-72 overflow-y-auto py-1.5 sm:min-w-72"
      role="listbox"
    >
      <li>
        <button type="button" class="w-full px-4 py-2 text-left text-sm text-brand-950/60 hover:bg-sand-100" @click="choose(null)">
          {{ t('search.anywhere') }}
        </button>
      </li>
      <li v-for="airport in filtered" :key="airport.id">
        <button
          type="button"
          class="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-sand-100"
          :class="airport.code === model && 'bg-brand-50'"
          @click="choose(airport)"
        >
          <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-sand-100 text-xs font-bold text-brand-700">
            {{ airport.code }}
          </span>
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold">{{ airport.city?.name }}</span>
            <span class="block truncate text-xs text-brand-950/55">{{ airport.name }}</span>
          </span>
        </button>
      </li>
      <li v-if="!filtered.length" class="px-4 py-3 text-sm text-brand-950/55">{{ t('search.noAirports') }}</li>
    </ul>
  </div>
</template>
