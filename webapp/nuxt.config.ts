// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  extends: [["../ui", { meta: { name: "ui" } }]],
  modules: ["@nuxt/fonts"],
  ssr: false,
  app: {
    head: {
      title: "livemuseum",
      meta: [
        { charset: "utf-8" },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "mobile-web-app-capable", content: "yes" },
        {
          name: "apple-mobile-web-app-status-bar-style",
          content: "black-translucent",
        },
      ],
    },
    pageTransition: { name: "fade", mode: "out-in" },
    layoutTransition: { name: "fade", mode: "out-in" },
  },
  css: [
    "maplibre-gl/dist/maplibre-gl.css",
    "./app/assets/styles/variables.css",
    "./app/assets/styles/app.css",
  ],
  runtimeConfig: {
    public: {
      // Empty by default → usePlaces serves mock-places.json (offline/dev).
      // Set NUXT_PUBLIC_API_BASE (e.g. http://localhost:8091 or the staging URL)
      // to switch to the live Winter CMS API. The browser never calls it
      // directly (it 403s on an Origin header); server/api/v1/[...].ts proxies.
      apiBase: "",
      // Override with NUXT_PUBLIC_POIS_API_KEY in deployed envs.
      poisApiKey: "livemuseum-pois-dev-key",
    },
  },
  experimental: {
    typedPages: true,
  },
  compatibilityDate: "2026-05-01",
  fonts: {
    defaults: {
      weights: [400, 500, 600],
      subsets: [
        // 'latin-ext',
        "latin",
      ],
    },
    families: [{ name: "Instrument Sans", provider: "bunny" }],
  },
  icon: {
    // customCollections: [
    //   { prefix: 'app', dir: './app/assets/icons' },
    // ],
  },
});
