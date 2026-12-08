<script setup>
import { useId } from 'vue'
import AppIcon from './AppIcon.vue'

/** Native select with our look. options: [{ value, label }] */
const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  label: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  error: { type: String, default: '' },
  icon: { type: String, default: null },
})

const id = useId()
</script>

<template>
  <div>
    <label v-if="props.label" :for="id" class="field-label">{{ props.label }}</label>
    <div class="relative">
      <AppIcon
        v-if="props.icon"
        :name="props.icon"
        class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-brand-400"
      />
      <select :id="id" v-model="model" class="field-input cursor-pointer appearance-none pr-10" :class="props.icon && 'pl-10'">
        <option v-for="option in props.options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <AppIcon
        name="chevron-down"
        class="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-brand-400"
      />
    </div>
    <p v-if="props.error" class="field-error">{{ props.error }}</p>
  </div>
</template>
