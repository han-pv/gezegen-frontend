<script setup>
import { onBeforeUnmount, watch } from 'vue'
import AppIcon from './AppIcon.vue'

const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  title: { type: String, default: '' },
  size: { type: String, default: 'md' }, // md | lg | xl
})

const WIDTHS = { md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-5xl' }

function onKey(event) {
  if (event.key === 'Escape') open.value = false
}

watch(open, (value) => {
  document.body.style.overflow = value ? 'hidden' : ''
  if (value) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
        <div class="absolute inset-0 bg-brand-950/50 backdrop-blur-sm" @click="open = false" />
        <div
          class="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
          :class="WIDTHS[props.size]"
          role="dialog"
          aria-modal="true"
        >
          <div class="mb-4 flex items-start justify-between gap-4">
            <h2 class="text-lg font-semibold">{{ props.title }}</h2>
            <button
              type="button"
              class="-m-1.5 rounded-lg p-1.5 text-brand-950/50 hover:bg-sand-100 hover:text-brand-950"
              @click="open = false"
            >
              <AppIcon name="x" class="size-5" />
            </button>
          </div>
          <slot />
          <div v-if="$slots.footer" class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
