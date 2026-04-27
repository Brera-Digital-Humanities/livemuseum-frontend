// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  extends: ['../ui'],
  modules: [
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@vueuse/nuxt',
    'reka-ui/nuxt',
  ],
  ssr: false,
  devtools: {
    enabled: true,
  },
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
  compatibilityDate: '2025-07-15',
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
  }
})
