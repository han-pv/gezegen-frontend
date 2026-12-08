<script setup>
const props = defineProps({ image: { type: Boolean, default: true } })
</script>

<template>
  <div class="card animate-pulse overflow-hidden">
    <div v-if="props.image" class="aspect-[4/3] bg-sand-200" />
    <div class="space-y-3 p-4">
      <div class="h-4 w-2/3 rounded bg-sand-200" />
      <div class="h-3 w-1/3 rounded bg-sand-200" />
      <div class="h-8 w-1/2 rounded bg-sand-200" />
    </div>
  </div>
</template>
