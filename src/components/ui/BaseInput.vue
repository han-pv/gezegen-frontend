<script setup>
import { useId } from 'vue'
import AppIcon from './AppIcon.vue'

/** Label + input + error message. Works with v-model; other attributes go to the <input>. */
const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  icon: { type: String, default: null },
})

defineOptions({ inheritAttrs: false })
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
      <input
        :id="id"
        v-model="model"
        :type="props.type"
        v-bind="$attrs"
        class="field-input"
        :class="[props.icon && 'pl-10', props.error && 'border-red-400 focus:border-red-500 focus:ring-red-100']"
        :aria-invalid="Boolean(props.error)"
      />
    </div>
    <p v-if="props.error" class="field-error">{{ props.error }}</p>
    <p v-else-if="props.hint" class="mt-1 text-xs text-brand-950/50">{{ props.hint }}</p>
  </div>
</template>
