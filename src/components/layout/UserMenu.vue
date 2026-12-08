<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuth } from '@/stores/auth'
import { useClickOutside } from '@/composables/useClickOutside'
import AppIcon from '@/components/ui/AppIcon.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'

const { t } = useI18n()
const router = useRouter()
const { user, logout } = useAuth()

const open = ref(false)
const root = ref(null)
useClickOutside(root, () => (open.value = false))

async function signOut() {
  open.value = false
  await logout()
  router.push({ name: 'home' })
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 transition hover:bg-brand-50"
      @click="open = !open"
    >
      <UserAvatar :name="user.name" :src="user.avatar_url" size="size-8" />
      <span class="hidden max-w-32 truncate text-sm font-semibold sm:block">{{ user.name }}</span>
      <AppIcon name="chevron-down" class="size-4 text-brand-400" />
    </button>
    <Transition
      enter-active-class="transition duration-150"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-100"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="card absolute right-0 z-40 mt-2 w-56 overflow-hidden py-1.5" @click="open = false">
        <div class="border-b border-sand-200 px-4 pt-1.5 pb-3">
          <p class="truncate text-sm font-semibold">{{ user.name }}</p>
          <p class="truncate text-xs text-brand-950/55">@{{ user.username }}</p>
        </div>
        <RouterLink :to="{ name: 'my-bookings' }" class="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-sand-100">
          <AppIcon name="ticket" class="size-4.5 text-brand-500" /> {{ t('nav.myTrips') }}
        </RouterLink>
        <RouterLink :to="{ name: 'profile' }" class="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-sand-100">
          <AppIcon name="user" class="size-4.5 text-brand-500" /> {{ t('nav.profile') }}
        </RouterLink>
        <button
          type="button"
          class="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-700 hover:bg-red-50"
          @click="signOut"
        >
          <AppIcon name="logout" class="size-4.5" /> {{ t('nav.logout') }}
        </button>
      </div>
    </Transition>
  </div>
</template>
