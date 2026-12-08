<script setup>
import { useI18n } from 'vue-i18n'
import AppIcon from './AppIcon.vue'

/** Laravel pagination "meta": { current_page, last_page } */
const props = defineProps({ meta: { type: Object, required: true } })
const emit = defineEmits(['change'])
const { t } = useI18n()

const buttonClass =
  'grid size-10 place-items-center rounded-xl bg-white shadow-(--shadow-soft) transition hover:bg-brand-50 disabled:opacity-40'
</script>

<template>
  <nav v-if="props.meta.last_page > 1" class="flex items-center justify-center gap-3">
    <button
      type="button"
      :class="buttonClass"
      :disabled="props.meta.current_page <= 1"
      :aria-label="t('common.previous')"
      @click="emit('change', props.meta.current_page - 1)"
    >
      <AppIcon name="chevron-left" class="size-5" />
    </button>
    <span class="text-sm text-brand-950/70">
      {{ t('common.page', { page: props.meta.current_page, last: props.meta.last_page }) }}
    </span>
    <button
      type="button"
      :class="buttonClass"
      :disabled="props.meta.current_page >= props.meta.last_page"
      :aria-label="t('common.next')"
      @click="emit('change', props.meta.current_page + 1)"
    >
      <AppIcon name="chevron-right" class="size-5" />
    </button>
  </nav>
</template>
