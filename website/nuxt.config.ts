// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  extends: [
    ['../ui', { meta: { name: 'ui' } }],
  ],
  modules: [
    '@nuxt/a11y',
    '@nuxt/fonts',
    '@nuxtjs/seo',
    '@vueuse/nuxt',
    'reka-ui/nuxt',
  ],
  css: [
    './app/assets/styles/variables.css',
    './app/assets/styles/app.css',
    'maplibre-gl/dist/maplibre-gl.css',
  ],
  experimental: {
    typedPages: true,
  },
  compatibilityDate: '2025-07-15',
  fonts: {
    defaults: {
      weights: [400, 500, 700],
      subsets: [
        // 'latin-ext',
        'latin',
      ],
    },
    families: [
      { name: 'Instrument Sans', provider: 'bunny' },
    ],
  },
  icon: {
    // customCollections: [
    //   { prefix: 'app', dir: './app/assets/icons' },
    // ],
  },
  linkChecker: {
    enabled: false,
  },
  ogImage: {
    enabled: false,
  },
  robots: {
    blockNonSeoBots: true,
    blockAiBots: true,
  },
  sitemap: {
    enabled: false,
  },
})
