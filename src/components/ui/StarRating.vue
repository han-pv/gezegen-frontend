<script setup>
import AppIcon from './AppIcon.vue'

/** Shows 1-5 stars. With "editable" it becomes a rating picker (v-model). */
const model = defineModel({ type: Number, default: 0 })
const props = defineProps({
  editable: { type: Boolean, default: false },
  size: { type: String, default: 'size-4' },
})

function pick(n) {
  if (props.editable) model.value = n
}
</script>

<template>
  <div class="inline-flex items-center gap-0.5" :aria-label="`${model}/5`">
    <component
      :is="props.editable ? 'button' : 'span'"
      v-for="n in 5"
      :key="n"
      :type="props.editable ? 'button' : undefined"
      :class="props.editable && 'rounded transition hover:scale-110'"
      @click="pick(n)"
    >
      <AppIcon
        name="star"
        :class="[props.size, n <= Math.round(model) ? 'fill-amber-400 text-amber-400' : 'text-sand-300']"
      />
    </component>
  </div>
</template>
