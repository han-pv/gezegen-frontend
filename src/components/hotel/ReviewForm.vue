<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { reviewsApi } from '@/api'
import { useForm } from '@/composables/useForm'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarRating from '@/components/ui/StarRating.vue'

/**
 * New review (with photos) or edit an existing one (text + rating only, as the API allows).
 * Emits "saved" with the review from the API.
 */
const props = defineProps({
  hotelSlug: { type: String, required: true },
  review: { type: Object, default: null }, // set = edit mode
})
const emit = defineEmits(['saved', 'cancel'])

const MAX_PHOTOS = 5
const { t } = useI18n()
const { form, errors, error, busy, submit } = useForm({
  rating: props.review?.rating ?? 0,
  body: props.review?.body ?? '',
})

const photos = ref([]) // [{ file, preview }]
const editing = computed(() => Boolean(props.review))

function addPhotos(event) {
  const files = Array.from(event.target.files ?? [])
  for (const file of files.slice(0, MAX_PHOTOS - photos.value.length)) {
    photos.value.push({ file, preview: URL.createObjectURL(file) })
  }
  event.target.value = ''
}

function removePhoto(index) {
  URL.revokeObjectURL(photos.value[index].preview)
  photos.value.splice(index, 1)
}

onBeforeUnmount(() => photos.value.forEach((photo) => URL.revokeObjectURL(photo.preview)))

async function save() {
  const saved = await submit(() =>
    editing.value
      ? reviewsApi.update(props.review.id, { rating: form.rating, body: form.body })
      : reviewsApi.create(props.hotelSlug, { rating: form.rating, body: form.body, photos: photos.value.map((p) => p.file) }),
  )
  if (saved) emit('saved', saved)
}

/** Photo errors come back as "photos.0", "photos.1"... show the first one. */
const photoError = computed(() => Object.entries(errors.value).find(([key]) => key.startsWith('photos'))?.[1])
</script>

<template>
  <form class="space-y-4" @submit.prevent="save">
    <BaseAlert v-if="error && !Object.keys(errors).length">{{ error }}</BaseAlert>

    <div>
      <span class="field-label">{{ t('reviews.yourRating') }}</span>
      <StarRating v-model="form.rating" editable size="size-7" />
      <p v-if="errors.rating" class="field-error">{{ errors.rating }}</p>
    </div>

    <div>
      <label class="field-label" for="review-body">{{ t('reviews.yourReview') }}</label>
      <textarea
        id="review-body"
        v-model="form.body"
        rows="4"
        maxlength="2000"
        class="field-input resize-y"
        :placeholder="t('reviews.placeholder')"
      />
      <p v-if="errors.body" class="field-error">{{ errors.body }}</p>
    </div>

    <div v-if="!editing">
      <span class="field-label">
        {{ t('reviews.photos') }} <span class="font-normal text-brand-950/50">({{ t('common.optional') }})</span>
      </span>
      <div class="flex flex-wrap gap-2">
        <div v-for="(photo, i) in photos" :key="photo.preview" class="relative size-20 overflow-hidden rounded-xl">
          <img :src="photo.preview" alt="" class="size-full object-cover" />
          <button
            type="button"
            class="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-brand-950/70 text-white"
            @click="removePhoto(i)"
          >
            <AppIcon name="x" class="size-3.5" />
          </button>
        </div>
        <label
          v-if="photos.length < MAX_PHOTOS"
          class="grid size-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-sand-300 text-brand-400 transition hover:border-brand-400 hover:text-brand-600"
        >
          <AppIcon name="camera" class="size-6" />
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple class="sr-only" @change="addPhotos" />
        </label>
      </div>
      <p class="mt-1 text-xs text-brand-950/50">{{ t('reviews.maxPhotos') }}</p>
      <p v-if="photoError" class="field-error">{{ photoError }}</p>
    </div>

    <div class="flex gap-2">
      <BaseButton type="submit" :loading="busy" :disabled="!form.rating || !form.body.trim()">
        {{ editing ? t('reviews.update') : t('reviews.submit') }}
      </BaseButton>
      <BaseButton variant="ghost" @click="emit('cancel')">{{ t('common.cancel') }}</BaseButton>
    </div>
  </form>
</template>
