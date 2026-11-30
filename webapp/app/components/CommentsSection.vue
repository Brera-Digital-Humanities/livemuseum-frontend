<template>
  <section class="comments">
    <header class="head">
      <h2 class="h">
        Commenti
      </h2>
      <div class="sort">
        <button :class="{ active: sort === 'top' }" @click="sort = 'top'">
          più graditi
        </button>
        <button :class="{ active: sort === 'recent' }" @click="sort = 'recent'">
          più recenti
        </button>
      </div>
    </header>

    <p class="disclaimer">
      <Icon name="lucide:info" size="13" />
      Commenti della community, non verificati.
    </p>

    <CommentComposer v-if="targetId" :target-id="targetId" @posted="onPosted" />

    <div v-if="!parents.length" class="empty">
      Ancora nessun commento.
    </div>

    <ul v-else class="list">
      <li v-for="c in parents" :key="c.id" class="thread">
        <div class="comment">
          <div class="row">
            <NuxtLink v-if="c.authorId" :to="`/u/${c.authorId}`" class="author">
              @{{ c.authorUsername }}
            </NuxtLink>
            <span v-else class="author">@{{ c.authorUsername }}</span>
            <span class="when">{{ timeAgo(c.createdAt) }}</span>
          </div>
          <p class="text">
            {{ c.removed ? 'Commento rimosso.' : c.text }}
          </p>
          <div class="meta">
            <button
              class="like-btn"
              :class="{ liked: likedOf(c) }"
              :aria-pressed="likedOf(c)"
              type="button"
              @click="toggleLike(c)"
            >
              <Icon name="lucide:heart" size="13" />{{ likesOf(c) }}
            </button>
          </div>
        </div>

        <div v-for="r in repliesOf(c.id)" :key="r.id" class="comment reply">
          <div class="row">
            <NuxtLink v-if="r.authorId" :to="`/u/${r.authorId}`" class="author">
              @{{ r.authorUsername }}
            </NuxtLink>
            <span v-else class="author">@{{ r.authorUsername }}</span>
            <span class="when">{{ timeAgo(r.createdAt) }}</span>
          </div>
          <p class="text">
            {{ r.removed ? 'Commento rimosso.' : r.text }}
          </p>
          <div class="meta">
            <button
              class="like-btn"
              :class="{ liked: likedOf(r) }"
              :aria-pressed="likedOf(r)"
              type="button"
              @click="toggleLike(r)"
            >
              <Icon name="lucide:heart" size="13" />{{ likesOf(r) }}
            </button>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { Comment } from '#shared/types/comment'
import { timeAgo } from '~/utils/format'

const props = defineProps<{ comments: Comment[], targetId?: string }>()

const route = useRoute()
const { isLoggedIn, setCommentLike } = useEngagement()

// Optimistic comments posted via the composer (only when `targetId` is set);
// reset when the target changes (navigated to a different photo/place).
const added = ref<Comment[]>([])
watch(() => props.targetId, () => {
  added.value = []
})
function onPosted(c: Comment) {
  added.value = [c, ...added.value]
}

const sort = ref<'top' | 'recent'>('top')

// Per-comment optimistic override (id → state); reads fall back to the prop.
// Keeps us from mutating props while still reflecting the toggle instantly.
const overrides = reactive<Record<string, { liked: boolean, likes: number }>>({})
const likedOf = (c: Comment) => overrides[c.id]?.liked ?? !!c.viewer?.liked
const likesOf = (c: Comment) => overrides[c.id]?.likes ?? c.likes

const visible = computed(() =>
  [
    ...added.value,
    ...props.comments,
  ].filter(c => !c.removed || c.text),
)

const parents = computed(() => {
  const tops = visible.value.filter(c => !c.parentId)
  return [...tops].sort((a, b) =>
    sort.value === 'top'
      ? likesOf(b) - likesOf(a)
      : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
})

function repliesOf(parentId: string) {
  return visible.value
    .filter(c => c.parentId === parentId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
}

async function toggleLike(c: Comment) {
  if (!isLoggedIn.value) {
    navigateTo({
      path: '/auth/login',
      query: { redirect: route.fullPath },
    })
    return
  }
  const liked = likedOf(c)
  const likes = likesOf(c)
  const next = !liked
  overrides[c.id] = {
    liked: next,
    likes: Math.max(0, likes + (next
      ? 1
      : -1)),
  }
  try {
    await setCommentLike(c.id, next)
  }
  catch {
    overrides[c.id] = { liked, likes } // rollback
  }
}
</script>

<style scoped>
.comments {
  border: 1px dashed var(--line);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.02);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.h {
  font-size: 15px;
  margin: 0;
}
.sort {
  display: flex;
  gap: 4px;
}
.sort button {
  font-size: 12px;
  color: var(--fg-mute);
  padding: 4px 8px;
  border-radius: var(--radius-pill);
}
.sort button.active {
  background: var(--bg-elev-2);
  color: var(--fg);
}
.disclaimer {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 12px;
  color: var(--fg-dim);
  font-style: italic;
}
.empty {
  color: var(--fg-mute);
  font-size: 13px;
  padding: 8px 0;
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.comment {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.reply {
  margin-top: 10px;
  margin-left: 16px;
  padding-left: 12px;
  border-left: 2px solid var(--line);
}
.row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.author {
  font-weight: var(--bold);
  font-size: 13px;
  color: var(--fg);
  text-decoration: none;
}
.when {
  font-size: 11px;
  color: var(--fg-dim);
}
.text {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--fg);
}
.meta {
  font-size: 12px;
  color: var(--fg-mute);
}
.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: var(--fg-mute);
  padding: 2px 4px;
  border-radius: var(--radius-pill);
  font-variant-numeric: tabular-nums;
}
.like-btn.liked {
  color: var(--accent);
}
</style>
