<script setup>
const props = defineProps({ light: { type: Boolean, default: false } })
</script>

<template>
  <RouterLink :to="{ name: 'home' }" class="flex items-center gap-2.5" aria-label="Gezegen">
    <svg viewBox="0 0 32 32" class="size-8" aria-hidden="true">
      <circle cx="16" cy="16" r="11" :fill="props.light ? '#EFEEEA' : '#2E6464'" />
      <ellipse
        cx="16"
        cy="16"
        rx="15"
        ry="5"
        fill="none"
        :stroke="props.light ? '#EFEEEA' : '#2E6464'"
        stroke-width="1.8"
        transform="rotate(-20 16 16)"
        opacity="0.6"
      />
    </svg>
    <span class="text-xl font-bold tracking-tight" :class="props.light ? 'text-white' : 'text-brand-700'">gezegen</span>
  </RouterLink>
</template>
