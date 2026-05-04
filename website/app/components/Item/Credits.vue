<template>
  <section class="item-credits">
    <div class="item-credits__inner">
      <p class="item-credits__author">
        {{ author }}
      </p>
      <div
        v-for="group in groups"
        :key="group.label"
        class="item-credits__group"
      >
        <span class="item-credits__label">{{ group.label }}</span>
        <div class="item-credits__pills">
          <a
            v-for="pill in group.pills"
            :key="pill.text"
            :href="pill.href || '#'"
            class="item-credits__pill"
          >
            {{ pill.text }}
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
interface CreditPill { text: string, href?: string }
interface CreditGroup { label: string, pills: CreditPill[] }

defineProps<{
  author: string
  groups: CreditGroup[]
}>()
</script>

<style lang="postcss" scoped>
.item-credits {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 520px;
  padding: 64px var(--app-padding);
  background-color: var(--light);
  color: var(--black);
}

.item-credits__inner {
  width: 100%;
  max-width: 960px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.item-credits__author {
  margin: 0 0 16px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1.5;
  text-align: center;
}

.item-credits__group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.item-credits__label {
  font-size: 16px;
  font-weight: var(--medium);
}

.item-credits__pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.item-credits__pill {
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  background-color: var(--black);
  color: var(--light);
  font-size: 16px;
  font-weight: var(--medium);
  letter-spacing: 0.1em;
  line-height: 1.2;
  height: 19px;
  border-radius: 2px;
  text-decoration: none;
  white-space: nowrap;
}

.item-credits__pill:hover {
  background-color: rgba(34, 25, 25, 0.85);
}
</style>
