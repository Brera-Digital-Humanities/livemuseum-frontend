import antfu from '@antfu/eslint-config'
import { createConfigForNuxt } from '@nuxt/eslint-config/flat'

// Nuxt layers/apps in this monorepo. Each one follows the Nuxt 4 `app/` layout.
const projects = ['api', 'ui', 'webapp', 'website']

export default createConfigForNuxt({
  features: {
    standalone: false,
    nuxt: {
      sortConfigKeys: true,
    },
  },
  dirs: {
    root: projects,
    src: projects.map(p => `${p}/app`),
    servers: projects.map(p => `${p}/server`),
  },
}).append(
  antfu({
    // …@antfu/eslint-config options
    // Vue ESLint Rule: https://eslint.vuejs.org/rules/
    formatters: { css: true },
    rules: {
      'antfu/top-level-function': 'off',
      'no-console': 'off',
      'node/prefer-global/process': 'off',
      'pnpm/json-enforce-catalog': 'off',
    },
  }),
  {
    files: ['**/*.vue'],
    rules: {
      'vue/block-order': [
        'error',
        {
          order: ['template', 'script', 'style'],
        },
      ],
      'vue/max-attributes-per-line': [
        'warn',
        {
          singleline: { max: 3 },
          multiline: { max: 1 },
        },
      ],
    },
  },
)
