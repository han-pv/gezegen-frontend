<script setup>
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '@/stores/auth'
import { useForm } from '@/composables/useForm'
import { safeRedirect } from '@/utils/redirect'
import AuthCard from '@/components/layout/AuthCard.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const auth = useAuth()
const { form, errors, error, busy, submit } = useForm({ username: '', password: '' })

async function login() {
  if (await submit(() => auth.login({ ...form }))) router.replace(safeRedirect(route.query.redirect))
}
</script>

<template>
  <AuthCard :title="t('auth.loginTitle')" :subtitle="t('auth.loginSubtitle')">
    <form class="space-y-4" @submit.prevent="login">
      <BaseAlert v-if="error && !Object.keys(errors).length">{{ error }}</BaseAlert>
      <BaseInput v-model="form.username" :label="t('auth.username')" :error="errors.username" icon="user" autocomplete="username" required />
      <BaseInput
        v-model="form.password"
        type="password"
        :label="t('auth.password')"
        :error="errors.password"
        autocomplete="current-password"
        required
      />
      <BaseButton type="submit" size="lg" block :loading="busy">{{ t('nav.login') }}</BaseButton>
    </form>
    <template #footer>
      {{ t('auth.noAccount') }}
      <RouterLink :to="{ name: 'register', query: route.query }" class="font-semibold text-brand-600 hover:underline">
        {{ t('nav.register') }}
      </RouterLink>
    </template>
  </AuthCard>
</template>
