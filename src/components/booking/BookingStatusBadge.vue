<script setup>
import { useI18n } from 'vue-i18n'

const props = defineProps({ status: { type: String, required: true } })
const { t } = useI18n()

const STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-brand-100 text-brand-800',
  cancelled: 'bg-sand-200 text-brand-950/60',
}
</script>

<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" :class="STYLES[props.status]">
    <span class="size-1.5 rounded-full bg-current" />
    {{ t(`booking.status.${props.status}`) }}
  </span>
</template>
