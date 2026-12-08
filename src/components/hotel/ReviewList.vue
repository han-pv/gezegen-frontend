<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { reviewsApi } from '@/api'
import { useAuth } from '@/stores/auth'
import { parseApiError } from '@/utils/errors'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseSpinner from '@/components/ui/BaseSpinner.vue'
import ReviewForm from './ReviewForm.vue'
import ReviewItem from './ReviewItem.vue'

/** Reviews of one hotel: list, "show more", write. Emits "changed" so the page can refresh the rating. */
const props = defineProps({ hotelSlug: { type: String, required: true } })
const emit = defineEmits(['changed'])

const { t } = useI18n()
const route = useRoute()
const { user } = useAuth()

const reviews = ref([])
const meta = ref(null)
const loading = ref(false)
const error = ref('')
const writing = ref(false)
const thanks = ref(false)

const hasMore = computed(() => meta.value && meta.value.current_page < meta.value.last_page)
const alreadyReviewed = computed(() => reviews.value.some((r) => r.user.id === user.value?.id))

async function load(page = 1) {
  loading.value = true
  error.value = ''
  try {
    const res = await reviewsApi.list(props.hotelSlug, page)
    reviews.value = page === 1 ? res.data : [...reviews.value, ...res.data]
    meta.value = res.meta
  } catch (e) {
    error.value = parseApiError(e).message
  } finally {
    loading.value = false
  }
}

function onCreated(review) {
  writing.value = false
  thanks.value = true
  reviews.value.unshift({ ...review, replies: [] })
  emit('changed')
}

function onUpdated(review) {
  reviews.value = reviews.value.map((r) => (r.id === review.id ? review : r))
  emit('changed')
}

function onDeleted(id) {
  reviews.value = reviews.value.filter((r) => r.id !== id)
  emit('changed')
}

onMounted(() => load())
</script>

<template>
  <section>
    <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-2xl font-bold tracking-tight">{{ t('reviews.title') }}</h2>
      <template v-if="!writing && !alreadyReviewed">
        <BaseButton v-if="user" icon="pencil" variant="secondary" @click="writing = true">{{ t('reviews.write') }}</BaseButton>
        <BaseButton v-else variant="secondary" icon="user" :to="{ name: 'login', query: { redirect: route.fullPath } }">
          {{ t('reviews.loginToWrite') }}
        </BaseButton>
      </template>
    </div>

    <BaseAlert v-if="thanks" type="success" class="my-4">{{ t('reviews.thanks') }}</BaseAlert>

    <div v-if="writing" class="card my-4 p-5">
      <ReviewForm :hotel-slug="props.hotelSlug" @saved="onCreated" @cancel="writing = false" />
    </div>

    <BaseAlert v-if="error" class="my-4">{{ error }}</BaseAlert>

    <div class="divide-y divide-sand-200">
      <ReviewItem
        v-for="review in reviews"
        :key="review.id"
        :review="review"
        :hotel-slug="props.hotelSlug"
        @updated="onUpdated"
        @deleted="onDeleted"
      />
    </div>

    <p v-if="!loading && !error && !reviews.length" class="py-8 text-center text-brand-950/55">{{ t('reviews.empty') }}</p>

    <div class="mt-4 flex justify-center">
      <BaseSpinner v-if="loading" class="size-6 text-brand-500" />
      <BaseButton v-else-if="hasMore" variant="secondary" @click="load(meta.current_page + 1)">
        {{ t('reviews.loadMore') }}
      </BaseButton>
    </div>
  </section>
</template>
