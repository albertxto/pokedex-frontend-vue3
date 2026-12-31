import { neostandard, plugins } from 'neostandard'
import pluginVue from 'eslint-plugin-vue'

export default [
  { ignores: ['dist', 'dev-dist', 'tests_output', 'public'] },
  ...neostandard({ env: ['browser'], ts: true, files: ['**/*.vue'] }),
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
    rules: {
      'no-template-curly-in-string': 'off',
      'vue/multi-word-component-names': 'off'
    }
  }
]
