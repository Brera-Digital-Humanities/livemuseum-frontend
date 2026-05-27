import type { Post } from '#shared/types/post'
import { useStorage } from '@vueuse/core'
import { del as idbDel, get as idbGet, set as idbSet } from 'idb-keyval'

export const usePosts = () => {
  const posts = useStorage<Post[]>('livemuseum:posts:v1', [], undefined, {
    mergeDefaults: true,
    onError: (e: unknown) => {
      console.warn('[posts] storage error', e)
    },
  })

  async function add(post: Post, photo: Blob): Promise<void> {
    await idbSet(`post:${post.id}:photo`, photo)
    posts.value = [post, ...posts.value]
  }

  function getById(id: string): Post | null {
    return posts.value.find(p => p.id === id) ?? null
  }

  async function getPhoto(id: string): Promise<Blob | null> {
    const blob = await idbGet<Blob>(`post:${id}:photo`)
    return blob ?? null
  }

  async function remove(id: string): Promise<void> {
    await idbDel(`post:${id}:photo`)
    posts.value = posts.value.filter(p => p.id !== id)
  }

  function clear() {
    posts.value.forEach((p) => {
      void idbDel(`post:${p.id}:photo`)
    })
    posts.value = []
  }

  return { posts, add, getById, getPhoto, remove, clear }
}
