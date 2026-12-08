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
const { form, errors, error, busy, submit } = useForm({
  name: '',
  username: '',
  password: '',
  password_confirmation: '',
})

async function register() {
  if (await submit(() => auth.register({ ...form }))) router.replace(safeRedirect(route.query.redirect))
}
</script>

<template>
  <AuthCard :title="t('auth.registerTitle')" :subtitle="t('auth.registerSubtitle')">
    <form class="space-y-4" @submit.prevent="register">
      <BaseAlert v-if="error && !Object.keys(errors).length">{{ error }}</BaseAlert>
      <BaseInput v-model="form.name" :label="t('auth.name')" :error="errors.name" autocomplete="name" maxlength="255" required />
      <BaseInput
        v-model="form.username"
        :label="t('auth.username')"
        :error="errors.username"
        icon="user"
        autocomplete="username"
        minlength="3"
        maxlength="30"
        required
      />
      <BaseInput
        v-model="form.password"
        type="password"
        :label="t('auth.password')"
        :error="errors.password"
        autocomplete="new-password"
        minlength="8"
        required
      />
      <BaseInput
        v-model="form.password_confirmation"
        type="password"
        :label="t('auth.passwordConfirm')"
        autocomplete="new-password"
        minlength="8"
        required
      />
      <BaseButton type="submit" size="lg" block :loading="busy">{{ t('nav.register') }}</BaseButton>
    </form>
    <template #footer>
      {{ t('auth.haveAccount') }}
      <RouterLink :to="{ name: 'login', query: route.query }" class="font-semibold text-brand-600 hover:underline">
        {{ t('nav.login') }}
      </RouterLink>
    </template>
  </AuthCard>
</template>
