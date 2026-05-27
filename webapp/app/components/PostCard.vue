<template>
  <article class="card">
    <div class="thumb">
      <img v-if="photoUrl" :src="photoUrl" alt="">
      <div v-else class="thumb-loading">
        …
      </div>
      <span v-if="post.isFirstPhoto" class="unlock-tag">sbloccato</span>
      <span v-if="post.privacy === 'private'" class="priv-tag">
        <Icon name="lucide:lock" size="12" />
      </span>
    </div>
    <div class="body">
      <div class="place">
        {{ place?.name ?? 'Luogo sconosciuto' }}
      </div>
      <div v-if="post.caption" class="caption">
        {{ post.caption }}
      </div>
      <div class="meta">
        <span>{{ when }}</span>
        <span class="sep">·</span>
        <span>{{ place?.municipality }}</span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Post } from '#shared/types/post'

const props = defineProps<{ post: Post }>()

const { getById } = usePlaces()
const { getPhoto } = usePosts()

const blob = ref<Blob | null>(null)
const photoUrl = useObjectUrl(blob)

onMounted(async () => {
  blob.value = await getPhoto(props.post.id)
})

const place = computed(() => getById(props.post.placeId))

const when = computed(() => {
  const d = new Date(props.post.createdAt)
  return d.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
})
</script>

<style scoped>
.card {
  background: var(--bg-elev);
  border-radius: var(--radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.thumb {
  position: relative;
  aspect-ratio: 4 / 3;
  background: #000;
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.thumb-loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--fg-dim);
}
.unlock-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  background: var(--accent);
  color: var(--accent-fg);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 10px;
  font-weight: var(--bold);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
}
.priv-tag {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  background: rgba(0, 0, 0, 0.5);
  color: var(--fg);
  border-radius: 50%;
  display: grid;
  place-items: center;
  backdrop-filter: blur(6px);
}
.body {
  padding: 14px 16px;
}
.place {
  font-weight: var(--bold);
  font-size: 15px;
  margin-bottom: 4px;
}
.caption {
  color: var(--fg);
  margin-bottom: 8px;
  font-size: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.meta {
  font-size: 12px;
  color: var(--fg-mute);
  display: flex;
  gap: 6px;
}
.sep {
  color: var(--fg-dim);
}
</style>
