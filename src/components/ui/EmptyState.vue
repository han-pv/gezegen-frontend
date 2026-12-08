<script setup>
import AppIcon from './AppIcon.vue'

const props = defineProps({
  icon: { type: String, default: 'search' },
  title: { type: String, required: true },
  text: { type: String, default: '' },
})
</script>

<template>
  <div class="card flex flex-col items-center px-6 py-14 text-center">
    <div class="mb-4 grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
      <AppIcon :name="props.icon" class="size-7" />
    </div>
    <h3 class="text-lg font-semibold">{{ props.title }}</h3>
    <p v-if="props.text" class="mt-1 max-w-sm text-sm text-brand-950/60">{{ props.text }}</p>
    <div v-if="$slots.default" class="mt-6"><slot /></div>
  </div>
</template>
