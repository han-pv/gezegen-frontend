<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useAuth } from '@/stores/auth'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AppLogo from './AppLogo.vue'
import LanguageSwitch from './LanguageSwitch.vue'
import UserMenu from './UserMenu.vue'

const { t } = useI18n()
const route = useRoute()
const { isLoggedIn, state } = useAuth()

const mobileOpen = ref(false)
watch(() => route.fullPath, () => (mobileOpen.value = false))

const links = [
  { name: 'hotels', label: 'nav.hotels', icon: 'hotel' },
  { name: 'flights', label: 'nav.flights', icon: 'plane' },
]
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-sand-200/80 bg-sand-100/85 backdrop-blur-lg">
    <div class="container-page flex h-16 items-center gap-6">
      <AppLogo />

      <nav class="hidden items-center gap-1 md:flex">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          :to="{ name: link.name }"
          class="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-brand-900/75 transition hover:bg-white hover:text-brand-900"
          active-class="!bg-white !text-brand-700 shadow-sm"
        >
          <AppIcon :name="link.icon" class="size-4.5" />
          {{ t(link.label) }}
        </RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        <LanguageSwitch />
        <template v-if="state.ready || !isLoggedIn">
          <UserMenu v-if="state.user" />
          <div v-else class="hidden items-center gap-2 sm:flex">
            <BaseButton variant="ghost" size="sm" :to="{ name: 'login', query: { redirect: route.fullPath } }">
              {{ t('nav.login') }}
            </BaseButton>
            <BaseButton size="sm" :to="{ name: 'register' }">{{ t('nav.register') }}</BaseButton>
          </div>
        </template>
        <button
          type="button"
          class="grid size-10 place-items-center rounded-xl text-brand-800 hover:bg-white md:hidden"
          :aria-label="t('nav.menu')"
          @click="mobileOpen = !mobileOpen"
        >
          <AppIcon :name="mobileOpen ? 'x' : 'menu'" class="size-5" />
        </button>
      </div>
    </div>

    <!-- Mobile menu -->
    <Transition
      enter-active-class="transition duration-150"
      enter-from-class="opacity-0 -translate-y-2"
      leave-active-class="transition duration-100"
      leave-to-class="opacity-0"
    >
      <nav v-if="mobileOpen" class="border-t border-sand-200 bg-sand-100 md:hidden">
        <div class="container-page flex flex-col gap-1 py-3">
          <RouterLink
            v-for="link in links"
            :key="link.name"
            :to="{ name: link.name }"
            class="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-white"
          >
            <AppIcon :name="link.icon" class="size-5 text-brand-500" /> {{ t(link.label) }}
          </RouterLink>
          <div v-if="!state.user" class="mt-2 grid grid-cols-2 gap-2">
            <BaseButton variant="secondary" :to="{ name: 'login' }">{{ t('nav.login') }}</BaseButton>
            <BaseButton :to="{ name: 'register' }">{{ t('nav.register') }}</BaseButton>
          </div>
        </div>
      </nav>
    </Transition>
  </header>
</template>
