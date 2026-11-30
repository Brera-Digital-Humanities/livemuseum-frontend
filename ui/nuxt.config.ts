import { createResolver } from 'nuxt/kit'

const { resolve } = createResolver(import.meta.url)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/icon',
    '@vueuse/nuxt',
    'reka-ui/nuxt',
  ],
  components: {
    dirs: [
      {
        path: resolve('./app/components'),
        pathPrefix: false,
        prefix: 'Ui',
      },
    ],
  },
  devtools: {
    enabled: true,
  },
  app: {
    head: {
      noscript: [
        { innerHTML: 'JavaScript is required' },
      ],
    },
    rootAttrs: {
      style: 'isolation: isolate;',
    },
  },
  css: [
    resolve('./app/assets/styles/preflight.css'),
    resolve('./app/assets/styles/variables.css'),
    resolve('./app/assets/styles/transitions.css'),
    resolve('./app/assets/styles/utilities.css'),
  ],
  telemetry: {
    enabled: false,
  },
  icon: {
    class: 'ui-icon',
    customCollections: [
      {
        prefix: 'ui',
        dir: resolve('./app/assets/icons'),
      },
    ],
  },
})
