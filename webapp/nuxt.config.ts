// https://nuxt.com/docs/api/configuration/nuxt-config
// Tiny polyfills for older phones (see app.head.script).
const LEGACY_POLYFILLS = `(function () {
  function at(n) {
    n = Math.trunc(n) || 0
    if (n < 0) n += this.length
    return n < 0 || n >= this.length ? undefined : this[n]
  }
  function def(o, k, v) {
    if (!o[k]) Object.defineProperty(o, k, { value: v, writable: true, configurable: true })
  }
  def(Array.prototype, 'at', at)
  def(String.prototype, 'at', at)
  def(Object, 'hasOwn', function (o, k) { return Object.prototype.hasOwnProperty.call(o, k) })
  def(Array.prototype, 'findLast', function (f, t) {
    for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return this[i]
  })
  def(Array.prototype, 'findLastIndex', function (f, t) {
    for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i
    return -1
  })
})()`

export default defineNuxtConfig({
  extends: [
    [
      '../ui',
      {
        meta: { name: 'ui' },
      },
    ],
  ],
  modules: ['@nuxt/fonts'],
  ssr: false,
  app: {
    head: {
      title: 'livemuseum',
      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1, viewport-fit=cover',
        },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        {
          name: 'apple-mobile-web-app-status-bar-style',
          content: 'black-translucent',
        },
      ],
      script: [
        {
          // Runs before the app bundle. Vue and vue-router call Array#at and
          // Object.hasOwn, missing before iOS/Safari 15.4 and Chrome 92/93;
          // the build target can lower syntax but not add these methods.
          innerHTML: LEGACY_POLYFILLS,
          tagPosition: 'head',
        },
      ],
    },
    pageTransition: { name: 'fade', mode: 'out-in' },
    layoutTransition: { name: 'fade', mode: 'out-in' },
  },
  css: [
    'maplibre-gl/dist/maplibre-gl.css',
    '@/assets/styles/variables.css',
    '@/assets/styles/app.css',
  ],
  runtimeConfig: {
    public: {
      // Empty by default → usePlaces serves mock-places.json (offline/dev).
      // Set NUXT_PUBLIC_API_BASE (e.g. http://localhost:8091 or the staging URL)
      // to switch to the live Winter CMS API. The browser never calls it
      // directly (it 403s on an Origin header); server/api/v1/[...].ts proxies.
      apiBase: '',
      // Override with NUXT_PUBLIC_POIS_API_KEY in deployed envs.
      poisApiKey: 'livemuseum-pois-dev-key',
    },
  },
  experimental: {
    typedPages: true,
    // Nuxt's entry import map (`<script type="importmap">`) needs Safari/iOS
    // 16.4+ and Chrome 89+: on older phones the app didn't load at all.
    entryImportMap: false,
  },
  compatibilityDate: '2026-05-01',
  vite: {
    build: {
      // Vite's default target is Safari/iOS 16.4 and Chrome 111, so older
      // phones would still fail on the syntax. iOS 15 covers e.g. iPhone 6s/7.
      target: [
        'es2020',
        'safari15',
        'ios15',
        'chrome92',
        'edge92',
        'firefox90',
      ],
    },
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
})
