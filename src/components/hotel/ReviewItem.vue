<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { reviewsApi } from '@/api'
import { useAuth } from '@/stores/auth'
import { useForm } from '@/composables/useForm'
import { useFormat } from '@/composables/useFormat'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarRating from '@/components/ui/StarRating.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import ReviewForm from './ReviewForm.vue'

/**
 * A main review (with its replies) or a reply (isReply).
 * The author can edit / delete; any logged-in user can reply to a main review.
 */
const props = defineProps({
  review: { type: Object, required: true },
  hotelSlug: { type: String, required: true },
  isReply: { type: Boolean, default: false },
})
const emit = defineEmits(['updated', 'deleted'])

const { t } = useI18n()
const { date } = useFormat()
const { user } = useAuth()

const isMine = computed(() => user.value?.id === props.review.user.id)
const editing = ref(false)
const replying = ref(false)
const deleting = ref(false)

// Reply / edit-reply form (text only)
const replyForm = useForm({ body: '' })
const editReplyForm = useForm({ body: props.review.body })

async function remove() {
  if (!window.confirm(t('reviews.confirmDelete'))) return
  deleting.value = true
  try {
    await reviewsApi.remove(props.review.id)
    emit('deleted', props.review.id)
  } finally {
    deleting.value = false
  }
}

function onEdited(review) {
  editing.value = false
  emit('updated', { ...props.review, ...review })
}

async function saveReplyEdit() {
  const saved = await editReplyForm.submit((form) => reviewsApi.update(props.review.id, { body: form.body }))
  if (saved) onEdited(saved)
}

async function sendReply() {
  const reply = await replyForm.submit((form) => reviewsApi.reply(props.review.id, form.body))
  if (!reply) return
  replying.value = false
  replyForm.reset({ body: '' })
  emit('updated', { ...props.review, replies: [...(props.review.replies ?? []), reply] })
}

function onChildUpdated(child) {
  emit('updated', { ...props.review, replies: props.review.replies.map((r) => (r.id === child.id ? child : r)) })
}

function onChildDeleted(id) {
  emit('updated', { ...props.review, replies: props.review.replies.filter((r) => r.id !== id) })
}
</script>

<template>
  <article :class="props.isReply ? 'rounded-2xl bg-sand-50 p-4' : 'py-6'">
    <header class="flex items-start gap-3">
      <UserAvatar :name="props.review.user.name" :src="props.review.user.avatar_url" :size="props.isReply ? 'size-8' : 'size-10'" />
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold">{{ props.review.user.name }}</p>
        <p class="text-xs text-brand-950/50">{{ date(props.review.created_at) }}</p>
      </div>
      <StarRating v-if="!props.isReply && !editing" :model-value="props.review.rating" />
    </header>

    <!-- Edit -->
    <div v-if="editing" class="mt-4">
      <ReviewForm v-if="!props.isReply" :hotel-slug="props.hotelSlug" :review="props.review" @saved="onEdited" @cancel="editing = false" />
      <form v-else class="space-y-2" @submit.prevent="saveReplyEdit">
        <textarea v-model="editReplyForm.form.body" rows="2" maxlength="2000" class="field-input" />
        <p v-if="editReplyForm.errors.value.body" class="field-error">{{ editReplyForm.errors.value.body }}</p>
        <div class="flex gap-2">
          <BaseButton type="submit" size="sm" :loading="editReplyForm.busy.value">{{ t('common.save') }}</BaseButton>
          <BaseButton variant="ghost" size="sm" @click="editing = false">{{ t('common.cancel') }}</BaseButton>
        </div>
      </form>
    </div>

    <template v-else>
      <p class="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-brand-950/85">{{ props.review.body }}</p>

      <div v-if="props.review.photos?.length" class="mt-3 flex flex-wrap gap-2">
        <a v-for="photo in props.review.photos" :key="photo.id" :href="photo.url" target="_blank" rel="noopener">
          <img :src="photo.url" alt="" loading="lazy" class="size-24 rounded-xl object-cover transition hover:opacity-90" />
        </a>
      </div>

      <div v-if="user" class="mt-3 flex flex-wrap gap-1">
        <button
          v-if="!props.isReply"
          type="button"
          class="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          @click="replying = !replying"
        >
          <AppIcon name="reply" class="size-4" /> {{ t('reviews.reply') }}
        </button>
        <template v-if="isMine">
          <button
            type="button"
            class="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
            @click="editing = true"
          >
            <AppIcon name="pencil" class="size-4" /> {{ t('common.edit') }}
          </button>
          <button
            type="button"
            class="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            :disabled="deleting"
            @click="remove"
          >
            <AppIcon name="trash" class="size-4" /> {{ t('common.delete') }}
          </button>
        </template>
      </div>
    </template>

    <!-- Replies -->
    <div v-if="!props.isReply && (props.review.replies?.length || replying)" class="mt-4 space-y-3 border-l-2 border-sand-200 pl-4 sm:ml-12">
      <ReviewItem
        v-for="reply in props.review.replies"
        :key="reply.id"
        :review="reply"
        :hotel-slug="props.hotelSlug"
        is-reply
        @updated="onChildUpdated"
        @deleted="onChildDeleted"
      />
      <form v-if="replying" class="flex items-start gap-2" @submit.prevent="sendReply">
        <div class="flex-1">
          <input
            v-model="replyForm.form.body"
            class="field-input"
            maxlength="2000"
            :placeholder="t('reviews.replyPlaceholder')"
          />
          <p v-if="replyForm.error.value" class="field-error">{{ replyForm.error.value }}</p>
        </div>
        <BaseButton type="submit" icon="send" :loading="replyForm.busy.value" :disabled="!replyForm.form.body.trim()">
          <span class="sr-only sm:not-sr-only">{{ t('reviews.send') }}</span>
        </BaseButton>
      </form>
    </div>
  </article>
</template>
