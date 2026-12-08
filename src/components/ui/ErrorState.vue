<script setup>
import { useI18n } from 'vue-i18n'
import BaseButton from './BaseButton.vue'
import EmptyState from './EmptyState.vue'

const props = defineProps({ message: { type: String, required: true } })
const emit = defineEmits(['retry'])
const { t } = useI18n()
</script>

<template>
  <EmptyState icon="alert" :title="t('errors.generic')" :text="props.message">
    <BaseButton variant="secondary" icon="refresh" @click="emit('retry')">{{ t('common.retry') }}</BaseButton>
  </EmptyState>
</template>
