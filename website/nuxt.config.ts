const site = {
  name: 'Livemuseum',
  description: '',
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  extends: [
    [
      '../ui',
      {
        meta: { name: 'ui' },
      },
    ],
  ],
  modules: [
    // '@nuxt/a11y',
    '@nuxt/fonts',
    '@nuxtjs/seo',
  ],
  app: {
    head: {
      templateParams: {
        siteName: site.name,
        separator: '|',
      },
    },
    pageTransition: { name: 'fade', mode: 'out-in' },
    rootAttrs: { id: 'app' },
  },
  css: [
    '@/assets/styles/variables.css',
    '@/assets/styles/animations.css',
    '@/assets/styles/prose.css',
    '@/assets/styles/app.css',
  ],
  site: {
    url: process.env.NUXT_SITE_URL || 'http://localhost:3000',
    name: site.name,
    description: site.description,
    defaultLocale: 'en',
  },
  appConfig: {
    site,
  },
  experimental: {
    typedPages: true,
  },
  compatibilityDate: '2026-07-01',
  aiReady: {
    enabled: false,
  },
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
    customCollections: [
      { prefix: 'app', dir: './app/assets/icons' },
    ],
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
