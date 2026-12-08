<script setup>
import { useI18n } from 'vue-i18n'
import AppLogo from './AppLogo.vue'

const { t } = useI18n()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="mt-24 bg-brand-900 text-sand-100">
    <div class="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
      <div class="lg:col-span-2">
        <AppLogo light />
        <p class="mt-4 max-w-sm text-sm text-sand-100/70">{{ t('footer.tagline') }}</p>
      </div>
      <div>
        <h3 class="text-sm font-semibold tracking-wide text-sand-100/50 uppercase">{{ t('footer.explore') }}</h3>
        <ul class="mt-4 space-y-2 text-sm">
          <li><RouterLink :to="{ name: 'hotels' }" class="hover:text-white">{{ t('nav.hotels') }}</RouterLink></li>
          <li><RouterLink :to="{ name: 'flights' }" class="hover:text-white">{{ t('nav.flights') }}</RouterLink></li>
        </ul>
      </div>
      <div>
        <h3 class="text-sm font-semibold tracking-wide text-sand-100/50 uppercase">{{ t('footer.account') }}</h3>
        <ul class="mt-4 space-y-2 text-sm">
          <li><RouterLink :to="{ name: 'my-bookings' }" class="hover:text-white">{{ t('nav.myTrips') }}</RouterLink></li>
          <li><RouterLink :to="{ name: 'profile' }" class="hover:text-white">{{ t('nav.profile') }}</RouterLink></li>
        </ul>
      </div>
    </div>
    <div class="border-t border-white/10">
      <p class="container-page py-5 text-xs text-sand-100/50">© {{ year }} Gezegen. {{ t('footer.rights') }}</p>
    </div>
  </footer>
</template>
