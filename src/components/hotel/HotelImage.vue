<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppIcon from '@/components/ui/AppIcon.vue'

/** A hotel photo with a soft placeholder when there is none (or it fails to load). */
const props = defineProps({
  src: { type: String, default: null },
  alt: { type: String, default: '' },
  compact: { type: Boolean, default: false }, // small thumbnail: icon only
})

const { t } = useI18n()
const failed = ref(false)
</script>

<template>
  <img
    v-if="props.src && !failed"
    :src="props.src"
    :alt="props.alt"
    loading="lazy"
    class="size-full object-cover"
    @error="failed = true"
  />
  <div v-else class="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-sand-200 to-brand-100 text-brand-400">
    <AppIcon name="hotel" :class="props.compact ? 'size-6' : 'size-10'" />
    <span v-if="!props.compact" class="text-xs font-medium">{{ t('hotels.noPhoto') }}</span>
  </div>
</template>
