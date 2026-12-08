<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { MAX_NIGHTS, MAX_ROOMS, addDaysIso, todayIso } from '@/utils/booking'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'

/** Check-in, check-out, guests, rooms. v-model: { check_in, check_out, guests, rooms } */
const stay = defineModel({ type: Object, required: true })
const { t } = useI18n()

const guestOptions = Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))
const roomOptions = Array.from({ length: MAX_ROOMS }, (_, i) => ({ value: i + 1, label: String(i + 1) }))

const minCheckOut = computed(() => (stay.value.check_in ? addDaysIso(stay.value.check_in, 1) : todayIso()))
const maxCheckOut = computed(() => (stay.value.check_in ? addDaysIso(stay.value.check_in, MAX_NIGHTS) : undefined))

function set(key, value) {
  const next = { ...stay.value, [key]: value }
  // Moving check-in past check-out: keep the same number of nights (at least one).
  if (key === 'check_in' && value && (!next.check_out || next.check_out <= value)) {
    next.check_out = addDaysIso(value, 1)
  }
  stay.value = next
}
</script>

<template>
  <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
    <BaseInput
      :model-value="stay.check_in"
      type="date"
      :label="t('rooms.checkIn')"
      :min="todayIso()"
      @update:model-value="set('check_in', $event)"
    />
    <BaseInput
      :model-value="stay.check_out"
      type="date"
      :label="t('rooms.checkOut')"
      :min="minCheckOut"
      :max="maxCheckOut"
      @update:model-value="set('check_out', $event)"
    />
    <BaseSelect
      :model-value="stay.guests"
      :label="t('rooms.guests')"
      :options="guestOptions"
      icon="users"
      @update:model-value="set('guests', Number($event))"
    />
    <BaseSelect
      :model-value="stay.rooms"
      :label="t('rooms.rooms')"
      :options="roomOptions"
      icon="hotel"
      @update:model-value="set('rooms', Number($event))"
    />
  </div>
</template>
