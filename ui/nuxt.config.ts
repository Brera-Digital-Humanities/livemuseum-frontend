import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const currentDir = dirname(fileURLToPath(import.meta.url))

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/icon',
    '@vueuse/nuxt',
    'reka-ui/nuxt',
  ],
  components: {
    dirs: [
      { path: join(currentDir, './app/components'), pathPrefix: false, prefix: 'Ui' },
    ],
  },
  devtools: {
    enabled: true,
  },
  app: {
    head: {
      noscript: [{ innerHTML: 'JavaScript is required' }],
    },
    rootAttrs: {
      style: 'isolation: isolate;',
    },
  },
  css: [
    join(currentDir, './app/assets/styles/preflight.css'),
    join(currentDir, './app/assets/styles/variables.css'),
    join(currentDir, './app/assets/styles/transitions.css'),
    join(currentDir, './app/assets/styles/utilities.css'),
  ],
  postcss: {
    plugins: {
      'postcss-nested': {},
    },
  },
  telemetry: {
    enabled: false,
  },
  eslint: {
    config: {
      autoInit: false,
      standalone: false,
      stylistic: true,
    },
  },
  icon: {
    class: 'ui-icon',
    customCollections: [
      { prefix: 'ui', dir: join(currentDir, './app/assets/icons') },
    ],
  },
})
