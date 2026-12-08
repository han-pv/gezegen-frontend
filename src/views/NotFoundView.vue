<script setup>
import { useI18n } from 'vue-i18n'
import BaseButton from '@/components/ui/BaseButton.vue'

const { t } = useI18n()
</script>

<template>
  <div class="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
    <p class="text-8xl font-black text-brand-200">404</p>
    <h1 class="mt-4 text-2xl font-bold">{{ t('common.notFound') }}</h1>
    <p class="mt-2 max-w-md text-brand-950/60">{{ t('common.notFoundText') }}</p>
    <BaseButton class="mt-8" icon="arrow-left" :to="{ name: 'home' }">{{ t('common.goHome') }}</BaseButton>
  </div>
</template>
