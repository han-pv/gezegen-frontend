<script setup>
import AppIcon from './AppIcon.vue'

const props = defineProps({
  type: { type: String, default: 'error' }, // error | success | info | warning
})

const STYLES = {
  error: { box: 'bg-red-50 text-red-800 ring-red-200', icon: 'alert' },
  success: { box: 'bg-brand-50 text-brand-800 ring-brand-200', icon: 'check-circle' },
  info: { box: 'bg-sand-50 text-brand-900 ring-sand-300', icon: 'alert' },
  warning: { box: 'bg-amber-50 text-amber-900 ring-amber-200', icon: 'clock' },
}
</script>

<template>
  <div class="flex items-start gap-3 rounded-xl px-4 py-3 text-sm ring-1" :class="STYLES[props.type].box" role="alert">
    <AppIcon :name="STYLES[props.type].icon" class="mt-0.5 size-4.5 shrink-0" />
    <div class="min-w-0 flex-1"><slot /></div>
  </div>
</template>
