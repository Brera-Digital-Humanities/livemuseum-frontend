// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  extends: [
    ['../ui', { meta: { name: 'ui' } }],
  ],
  modules: [
    '@nuxt/fonts',
  ],
  ssr: false,
  app: {
    head: {
      title: 'lovemuseum',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      ],
    },
  },
  css: [
    'maplibre-gl/dist/maplibre-gl.css',
    './app/assets/styles/variables.css',
    './app/assets/styles/app.css',
  ],
  experimental: {
    typedPages: true,
  },
  compatibilityDate: '2026-05-01',
  fonts: {
    defaults: {
      weights: [400, 500, 600],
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
})
