// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/a11y',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/seo',
    'reka-ui/nuxt',
  ],
  devtools: {
    enabled: true,
  },
  css: [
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
