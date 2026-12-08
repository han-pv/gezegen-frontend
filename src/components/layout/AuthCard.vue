<script setup>
import AppLogo from './AppLogo.vue'

/** Centered card used by the login and register pages. */
const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <div class="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
    <div class="pointer-events-none absolute -top-40 -left-40 size-[30rem] rounded-full bg-brand-200/40 blur-3xl" aria-hidden="true" />
    <div class="pointer-events-none absolute -right-40 -bottom-40 size-[30rem] rounded-full bg-brand-300/30 blur-3xl" aria-hidden="true" />
    <div class="card relative w-full max-w-md p-7 sm:p-9">
      <AppLogo />
      <h1 class="mt-6 text-2xl font-bold tracking-tight">{{ props.title }}</h1>
      <p v-if="props.subtitle" class="mt-1 text-sm text-brand-950/60">{{ props.subtitle }}</p>
      <div class="mt-6"><slot /></div>
      <div v-if="$slots.footer" class="mt-6 border-t border-sand-200 pt-5 text-center text-sm text-brand-950/60">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
