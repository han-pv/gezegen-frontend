<script setup>
const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <div class="mb-6 flex items-end justify-between gap-4">
    <div>
      <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">{{ props.title }}</h2>
      <p v-if="props.subtitle" class="mt-1 text-brand-950/60">{{ props.subtitle }}</p>
    </div>
    <slot />
  </div>
</template>
