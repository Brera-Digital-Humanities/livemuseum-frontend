<script setup lang="ts">

type CardProp = {
    image?: {
        src: string,
        alt: string,
    }
    title: string,
    to: string,
    labels: string[],
    as?: string
}

withDefaults(defineProps<CardProp>(), {
    as: 'h3'
})

</script>
<template>
    <div class="card update">
        <figure><img v-if="image" :src="image.src" :alt="image.alt" /></figure>
        <div class="content">
            <component :is="as" class="title">
                <NuxtLink :to="to" class="stretched-link">
                    {{ title }}
                </NuxtLink>
            </component>
            <div class="labels">
                <span v-for="label in labels">{{ label }}</span>
            </div>
        </div>
    </div>
</template>
<style scoped>
.card.update {
    position: relative;
    border-top: 1px solid var(--black);

    display: flex;
    gap: 20px;
    max-width: 60ch;

    figure {
        min-width: 240px;
        min-height: 240px;

        height: 100%;
        width: auto;
        aspect-ratio: 1;

        background-color: var(--accent);

        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }

    .content {

        display: flex;
        flex-direction: column;

        padding-top: 12px;
        padding-bottom: 8px;

        .title {
            font-size: var(--text);
            font-weight: var(--bold);
            letter-spacing: 0.1em;
            line-height: 1.2;

            margin-block: 0;
        }

        .labels {
            margin-top: auto;
            display: flex;
            gap: 4px;

            font-size: var(--text-mini);
            font-weight: var(--medium);


            span {
                background-color: var(--black);
                color: var(--white);
                padding: 2px;
                border-radius: 2px;
            }
        }

    }
}
</style>