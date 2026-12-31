import { neostandard, plugins } from 'neostandard'
import pluginVue from 'eslint-plugin-vue'

export default [
  { ignores: ['coverage', 'dist', 'dev-dist', 'tests_output', 'public'] },
  ...neostandard({
    env: ['browser'], ts: true, files: ['**/*.vue'], filesTs: ['**/*.mts']
  }),
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: plugins['typescript-eslint'].parser }
    }
  },
  {
    // TypeScript already reports undefined variables
    files: ['**/*.ts', '**/*.mts', '**/*.vue'],
    rules: { 'no-undef': 'off' }
  },
  {
    // Tests define small stub components
    files: ['tests/unit/**/*.ts'],
    rules: {
      'vue/one-component-per-file': 'off',
      'vue/require-default-prop': 'off'
    }
  },
  {
    rules: {
      'no-template-curly-in-string': 'off',
      'vue/multi-word-component-names': 'off'
    }
  }
]
