<script setup>
import { useI18n } from 'vue-i18n'
import { todayIso } from '@/utils/booking'
import BaseInput from '@/components/ui/BaseInput.vue'

/**
 * Inputs for one passenger. v-model is { full_name, passport_number, birth_date }.
 * errors: the whole 422 "errors" object; we pick "passengers.<index>.<field>".
 */
const passenger = defineModel({ type: Object, required: true })
const props = defineProps({
  index: { type: Number, required: true },
  errors: { type: Object, default: () => ({}) },
})

const { t } = useI18n()
const error = (field) => props.errors[`passengers.${props.index}.${field}`] ?? ''
</script>

<template>
  <div class="grid gap-3 sm:grid-cols-2">
    <BaseInput
      v-model="passenger.full_name"
      class="sm:col-span-2"
      :label="t('flights.fullName')"
      :error="error('full_name')"
      autocomplete="name"
      maxlength="255"
      required
    />
    <BaseInput
      :model-value="passenger.passport_number"
      :label="t('flights.passport')"
      :error="error('passport_number')"
      maxlength="20"
      pattern="[A-Za-z0-9]{5,20}"
      class="uppercase"
      required
      @update:model-value="passenger.passport_number = String($event).toUpperCase()"
    />
    <BaseInput
      v-model="passenger.birth_date"
      type="date"
      :label="t('flights.birthDate')"
      :error="error('birth_date')"
      min="1900-01-02"
      :max="todayIso()"
      required
    />
  </div>
</template>
