<script setup>
import { nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useAuth } from '@/stores/auth'
import { useChat } from '@/composables/useChat'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

/** Floating AI assistant (bottom right). Needs a login because /api/chat is locked. */
const { t } = useI18n()
const route = useRoute()
const { user } = useAuth()
const { state, send, reset, toggle, close } = useChat()

const text = ref('')
const list = ref(null)
const input = ref(null)

async function scrollDown() {
  await nextTick()
  list.value?.scrollTo({ top: list.value.scrollHeight, behavior: 'smooth' })
}

async function submit(message = text.value) {
  if (!message.trim()) return
  text.value = ''
  const sending = send(message)
  scrollDown()
  await sending
  scrollDown()
}

watch(
  () => state.open,
  async (open) => {
    if (!open) return
    scrollDown()
    await nextTick()
    input.value?.focus()
  },
)

const suggestions = ['chat.suggestion1', 'chat.suggestion2', 'chat.suggestion3']
</script>

<template>
  <div class="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
    <Transition
      enter-active-class="transition duration-200 origin-bottom-right"
      enter-from-class="opacity-0 scale-95 translate-y-2"
      leave-active-class="transition duration-150 origin-bottom-right"
      leave-to-class="opacity-0 scale-95"
    >
      <section
        v-if="state.open"
        class="card flex h-[min(36rem,calc(100vh-7rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden sm:w-96"
        :aria-label="t('chat.title')"
      >
        <header class="flex items-center gap-3 bg-brand-700 px-4 py-3.5 text-white">
          <span class="grid size-9 place-items-center rounded-xl bg-white/15">
            <AppIcon name="sparkles" class="size-5" />
          </span>
          <div class="min-w-0 flex-1">
            <h2 class="text-sm font-semibold">{{ t('chat.title') }}</h2>
            <p class="truncate text-xs text-white/70">{{ t('chat.subtitle') }}</p>
          </div>
          <button
            v-if="state.messages.length"
            type="button"
            class="rounded-lg p-1.5 hover:bg-white/15"
            :title="t('chat.clear')"
            @click="reset"
          >
            <AppIcon name="refresh" class="size-4.5" />
          </button>
          <button type="button" class="rounded-lg p-1.5 hover:bg-white/15" :aria-label="t('common.close')" @click="close">
            <AppIcon name="x" class="size-5" />
          </button>
        </header>

        <!-- Not logged in -->
        <div v-if="!user" class="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <AppIcon name="chat" class="size-10 text-brand-300" />
          <p class="text-sm text-brand-950/70">{{ t('chat.loginRequired') }}</p>
          <BaseButton :to="{ name: 'login', query: { redirect: route.fullPath } }" @click="close">{{ t('nav.login') }}</BaseButton>
        </div>

        <template v-else>
          <div ref="list" class="flex-1 space-y-3 overflow-y-auto bg-sand-50 p-4">
            <div class="max-w-[85%] rounded-2xl rounded-tl-md bg-white px-4 py-2.5 text-sm shadow-sm">
              {{ t('chat.welcome') }}
            </div>

            <div v-if="!state.messages.length" class="flex flex-wrap gap-2 pt-1">
              <button
                v-for="key in suggestions"
                :key="key"
                type="button"
                class="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-50"
                @click="submit(t(key))"
              >
                {{ t(key) }}
              </button>
            </div>

            <div
              v-for="(message, i) in state.messages"
              :key="i"
              class="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line shadow-sm"
              :class="message.role === 'user' ? 'ml-auto rounded-tr-md bg-brand-600 text-white' : 'rounded-tl-md bg-white'"
            >
              {{ message.content }}
            </div>

            <div v-if="state.sending" class="flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-white px-4 py-3 shadow-sm">
              <span v-for="n in 3" :key="n" class="size-1.5 animate-bounce rounded-full bg-brand-400" :style="{ animationDelay: `${n * 120}ms` }" />
              <span class="sr-only">{{ t('chat.thinking') }}</span>
            </div>

            <p v-if="state.error" class="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {{ state.error === 'network' ? t('errors.network') : state.error }}
            </p>
          </div>

          <form class="flex items-center gap-2 border-t border-sand-200 bg-white p-3" @submit.prevent="submit()">
            <input
              ref="input"
              v-model="text"
              type="text"
              maxlength="2000"
              class="field-input flex-1"
              :placeholder="t('chat.placeholder')"
              :disabled="state.sending"
            />
            <button
              type="submit"
              class="grid size-10.5 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-40"
              :disabled="state.sending || !text.trim()"
              :aria-label="t('chat.send')"
            >
              <AppIcon name="send" class="size-4.5" />
            </button>
          </form>
        </template>
      </section>
    </Transition>

    <button
      type="button"
      class="grid size-14 place-items-center rounded-full bg-brand-600 text-white shadow-xl shadow-brand-900/25 transition hover:scale-105 hover:bg-brand-700"
      :aria-label="t('chat.open')"
      @click="toggle"
    >
      <AppIcon :name="state.open ? 'x' : 'sparkles'" class="size-6" />
    </button>
  </div>
</template>
