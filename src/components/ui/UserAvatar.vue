<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, default: '' },
  src: { type: String, default: null },
  size: { type: String, default: 'size-10' },
})

const initials = computed(() =>
  props.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join(''),
)
</script>

<template>
  <img v-if="props.src" :src="props.src" :alt="props.name" class="shrink-0 rounded-full object-cover" :class="props.size" />
  <span
    v-else
    class="grid shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
    :class="props.size"
  >
    {{ initials || '?' }}
  </span>
</template>
