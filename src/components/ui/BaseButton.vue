<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppIcon from './AppIcon.vue'
import BaseSpinner from './BaseSpinner.vue'

/** A button, or a router link that looks like a button (pass "to"). */
const props = defineProps({
  variant: { type: String, default: 'primary' }, // primary | secondary | ghost | danger | light
  size: { type: String, default: 'md' }, // sm | md | lg
  to: { type: [String, Object], default: null },
  type: { type: String, default: 'button' },
  icon: { type: String, default: null },
  iconRight: { type: String, default: null },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
})

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm',
  secondary: 'bg-white text-brand-800 ring-1 ring-sand-300 hover:bg-sand-50 hover:ring-brand-300',
  ghost: 'text-brand-700 hover:bg-brand-50',
  danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
  light: 'bg-white/15 text-white ring-1 ring-white/30 backdrop-blur hover:bg-white/25',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-13 px-7 text-base gap-2.5 rounded-xl',
}

const classes = computed(() => [
  'inline-flex items-center justify-center font-semibold whitespace-nowrap transition select-none',
  'disabled:pointer-events-none disabled:opacity-50',
  VARIANTS[props.variant] || VARIANTS.primary,
  SIZES[props.size] || SIZES.md,
  props.block && 'w-full',
])
</script>

<template>
  <RouterLink v-if="props.to" :to="props.to" :class="classes">
    <AppIcon v-if="props.icon" :name="props.icon" class="size-4.5" />
    <slot />
    <AppIcon v-if="props.iconRight" :name="props.iconRight" class="size-4.5" />
  </RouterLink>
  <button v-else :type="props.type" :class="classes" :disabled="props.disabled || props.loading">
    <BaseSpinner v-if="props.loading" class="size-4.5" />
    <AppIcon v-else-if="props.icon" :name="props.icon" class="size-4.5" />
    <slot />
    <AppIcon v-if="props.iconRight" :name="props.iconRight" class="size-4.5" />
  </button>
</template>
