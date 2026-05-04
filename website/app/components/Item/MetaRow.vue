<template>
  <div class="meta-row">
    <div class="meta-row__label">
      {{ label }}
    </div>
    <div class="meta-row__value">
      <span v-if="value" class="meta-row__text">{{ value }}</span>
      <template v-if="pills?.length">
        <a
          v-for="pill in pills"
          :key="pill.text"
          class="meta-row__pill"
          :href="pill.href || '#'"
          :target="pill.href?.startsWith('http') ? '_blank' : undefined"
          :rel="pill.href?.startsWith('http') ? 'noopener noreferrer' : undefined"
        >
          {{ pill.text }}
        </a>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
interface MetaPill { text: string, href?: string }
interface RowProps {
  label: string
  value?: string
  pills?: MetaPill[]
}

defineProps<RowProps>()
</script>

<style lang="postcss" scoped>
.meta-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 4px 0 4px 2px;
  border-top: 1px solid var(--black);
  font-size: 13px;
  font-weight: var(--medium);
  line-height: 1.2;
  color: var(--black);
}

.meta-row__label {
  flex-shrink: 0;
  min-width: 120px;
}

.meta-row__value {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 4px 8px;
  max-width: 678px;
  text-align: right;
}

.meta-row__text {
  letter-spacing: 0.1em;
}

.meta-row__pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 4px;
  background-color: var(--black);
  color: var(--light);
  font-size: 13px;
  font-weight: var(--medium);
  letter-spacing: 0.1em;
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta-row__pill:hover {
  background-color: rgba(34, 25, 25, 0.85);
}

@media (max-width: 767px) {
  .meta-row {
    flex-direction: column;
    gap: 6px;
  }

  .meta-row__value {
    justify-content: flex-start;
    text-align: left;
  }
}
</style>
