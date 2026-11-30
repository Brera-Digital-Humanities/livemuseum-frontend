<template>
  <form class="composer" @submit.prevent="submit">
    <textarea
      v-model="text"
      class="input"
      :maxlength="MAX"
      rows="2"
      :placeholder="isLoggedIn ? 'Scrivi un commento…' : 'Accedi per commentare'"
      :disabled="posting"
      @focus="onFocus"
    />
    <div class="row">
      <span class="count" :class="{ warn: remaining < 20 }">{{ remaining }}</span>
      <button class="send" type="submit" :disabled="!canSend">
        {{ posting ? 'Invio…' : 'Invia' }}
      </button>
    </div>

    <Transition name="fade">
      <div v-if="toast" class="toast">
        {{ toast }}
      </div>
    </Transition>
  </form>
</template>

<script setup lang="ts">
import type { Comment } from '#shared/types/comment'
import { RULES } from '~/utils/rules'

// `targetId` is polymorphic — a picture id (SCR-11) or a POI id (place comments).
const props = defineProps<{ targetId: string }>()
const emit = defineEmits<{ posted: [comment: Comment] }>()

const MAX = RULES.COMMENT_MAX_CHARS
const auth = useAuth()
const route = useRoute()
const { isLoggedIn, createComment } = useEngagement()

const text = ref('')
const posting = ref(false)
const toast = ref<string | null>(null)

const remaining = computed(() => MAX - text.value.length)
const canSend = computed(() => isLoggedIn.value && text.value.trim().length > 0 && !posting.value)

function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => (toast.value = null), 2200)
}

function promptLogin() {
  navigateTo({
    path: '/auth/login',
    query: { redirect: route.fullPath },
  })
}

function onFocus() {
  if (!isLoggedIn.value)
    promptLogin()
}

async function submit() {
  if (!isLoggedIn.value) {
    promptLogin()
    return
  }
  const body = text.value.trim()
  if (!body || posting.value)
    return
  posting.value = true
  try {
    await createComment(props.targetId, body)
    // The API doesn't return the created row reliably, so emit an optimistic
    // comment built from the current user; the list prepends it instantly.
    emit('posted', {
      id: `tmp-${Date.now()}`,
      authorUsername: auth.account.value?.username ?? 'tu',
      text: body,
      likes: 0,
      reports: 0,
      removed: false,
      createdAt: new Date().toISOString(),
      viewer: { liked: false },
    })
    text.value = ''
  }
  catch {
    showToast('Invio non riuscito, riprova')
  }
  finally {
    posting.value = false
  }
}
</script>

<style scoped>
.composer {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.input {
  width: 100%;
  resize: vertical;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.4;
}
.input:focus {
  outline: none;
  border-color: var(--accent);
}
.row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}
.count {
  font-size: 12px;
  color: var(--fg-dim);
  font-variant-numeric: tabular-nums;
}
.count.warn {
  color: var(--danger);
}
.send {
  padding: 8px 18px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: var(--accent-fg);
  font-size: 13px;
  font-weight: var(--bold);
}
.send:disabled {
  opacity: 0.5;
}
.toast {
  position: fixed;
  left: 50%;
  bottom: 80px;
  transform: translateX(-50%);
  background: var(--bg-elev-2);
  color: var(--fg);
  padding: 10px 16px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  z-index: 200;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
