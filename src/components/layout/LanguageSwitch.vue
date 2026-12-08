<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { LOCALES, setLocale } from '@/i18n'
import AppIcon from '@/components/ui/AppIcon.vue'
import { useClickOutside } from '@/composables/useClickOutside'

const props = defineProps({ dark: { type: Boolean, default: false } })

const { locale, t } = useI18n()
const open = ref(false)
const root = ref(null)
useClickOutside(root, () => (open.value = false))

function choose(code) {
  setLocale(code)
  open.value = false
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition"
      :class="props.dark ? 'text-white hover:bg-white/10' : 'text-brand-800 hover:bg-brand-50'"
      :aria-label="t('lang.label')"
      @click="open = !open"
    >
      <AppIcon name="globe" class="size-4.5" />
      {{ LOCALES.find((l) => l.code === locale)?.short }}
    </button>
    <Transition
      enter-active-class="transition duration-150"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-100"
      leave-to-class="opacity-0"
    >
      <ul v-if="open" class="card absolute right-0 z-40 mt-2 w-44 overflow-hidden py-1.5">
        <li v-for="item in LOCALES" :key="item.code">
          <button
            type="button"
            class="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-brand-950 hover:bg-sand-100"
            @click="choose(item.code)"
          >
            {{ item.label }}
            <AppIcon v-if="item.code === locale" name="check" class="size-4 text-brand-600" />
          </button>
        </li>
      </ul>
    </Transition>
  </div>
</template>
