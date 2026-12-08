<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { profileApi } from '@/api'
import { useAuth } from '@/stores/auth'
import { useForm } from '@/composables/useForm'
import { useFormat } from '@/composables/useFormat'
import { parseApiError } from '@/utils/errors'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'

const { t } = useI18n()
const { date } = useFormat()
const { user, setUser } = useAuth()

// Personal details
const details = useForm({ name: user.value.name, phone: user.value.phone ?? '' })
const detailsSaved = ref(false)

async function saveDetails() {
  detailsSaved.value = false
  const updated = await details.submit((form) => profileApi.update({ name: form.name, phone: form.phone || null }))
  if (updated) {
    setUser(updated)
    detailsSaved.value = true
  }
}

// Avatar
const avatarBusy = ref(false)
const avatarError = ref('')

async function changeAvatar(action) {
  avatarBusy.value = true
  avatarError.value = ''
  try {
    setUser(await action())
  } catch (e) {
    const parsed = parseApiError(e)
    avatarError.value = parsed.fields.avatar ?? parsed.message
  } finally {
    avatarBusy.value = false
  }
}

function onAvatarPicked(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (file) changeAvatar(() => profileApi.uploadAvatar(file))
}

// Password
const password = useForm({ current_password: '', password: '', password_confirmation: '' })
const passwordChanged = ref(false)

async function savePassword() {
  passwordChanged.value = false
  if (await password.submit((form) => profileApi.updatePassword({ ...form }))) {
    password.reset()
    passwordChanged.value = true
  }
}
</script>

<template>
  <div v-if="user" class="container-page max-w-3xl py-8 sm:py-12">
    <!-- Header -->
    <div class="mb-8 flex items-center gap-5">
      <UserAvatar :name="user.name" :src="user.avatar_url" size="size-20 text-2xl" />
      <div>
        <h1 class="text-3xl font-bold tracking-tight">{{ user.name }}</h1>
        <p class="text-brand-950/60">@{{ user.username }} · {{ t('profile.memberSince', { date: date(user.created_at) }) }}</p>
      </div>
    </div>

    <div class="space-y-6">
      <!-- Avatar -->
      <section class="card p-5 sm:p-6">
        <h2 class="mb-4 text-lg font-semibold">{{ t('profile.avatar') }}</h2>
        <div class="flex flex-wrap items-center gap-4">
          <UserAvatar :name="user.name" :src="user.avatar_url" size="size-16" />
          <label
            class="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
            :class="avatarBusy && 'pointer-events-none opacity-50'"
          >
            {{ t('profile.uploadAvatar') }}
            <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" @change="onAvatarPicked" />
          </label>
          <BaseButton v-if="user.avatar_url" variant="ghost" :loading="avatarBusy" @click="changeAvatar(profileApi.removeAvatar)">
            {{ t('profile.removeAvatar') }}
          </BaseButton>
        </div>
        <p class="mt-2 text-xs text-brand-950/50">{{ t('profile.avatarHint') }}</p>
        <BaseAlert v-if="avatarError" class="mt-3">{{ avatarError }}</BaseAlert>
      </section>

      <!-- Details -->
      <section class="card p-5 sm:p-6">
        <h2 class="mb-4 text-lg font-semibold">{{ t('profile.personal') }}</h2>
        <form class="space-y-4" @submit.prevent="saveDetails">
          <BaseAlert v-if="detailsSaved" type="success">{{ t('profile.saved') }}</BaseAlert>
          <div class="grid gap-4 sm:grid-cols-2">
            <BaseInput v-model="details.form.name" :label="t('auth.name')" :error="details.errors.value.name" required />
            <BaseInput
              v-model="details.form.phone"
              type="tel"
              :label="t('profile.phone')"
              :error="details.errors.value.phone"
              icon="phone"
              placeholder="+993 6X XXXXXX"
            />
          </div>
          <BaseButton type="submit" :loading="details.busy.value">{{ t('common.save') }}</BaseButton>
        </form>
      </section>

      <!-- Password -->
      <section class="card p-5 sm:p-6">
        <h2 class="mb-4 text-lg font-semibold">{{ t('profile.password') }}</h2>
        <form class="space-y-4" @submit.prevent="savePassword">
          <BaseAlert v-if="passwordChanged" type="success">{{ t('profile.passwordChanged') }}</BaseAlert>
          <BaseInput
            v-model="password.form.current_password"
            type="password"
            :label="t('profile.currentPassword')"
            :error="password.errors.value.current_password"
            autocomplete="current-password"
            required
          />
          <div class="grid gap-4 sm:grid-cols-2">
            <BaseInput
              v-model="password.form.password"
              type="password"
              :label="t('profile.newPassword')"
              :error="password.errors.value.password"
              autocomplete="new-password"
              minlength="8"
              required
            />
            <BaseInput
              v-model="password.form.password_confirmation"
              type="password"
              :label="t('profile.confirmPassword')"
              autocomplete="new-password"
              minlength="8"
              required
            />
          </div>
          <BaseButton type="submit" :loading="password.busy.value">{{ t('profile.changePassword') }}</BaseButton>
        </form>
      </section>
    </div>
  </div>
</template>
