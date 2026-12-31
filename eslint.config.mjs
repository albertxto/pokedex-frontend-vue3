import { neostandard } from 'neostandard'
import pluginVue from 'eslint-plugin-vue'

export default [
  { ignores: ['dist', 'dev-dist', 'tests_output', 'public'] },
  ...neostandard({ env: ['browser'] }),
  ...pluginVue.configs['flat/recommended'],
  {
    languageOptions: {
      globals: {
        // ignore nightwatch globals
        after: false,
        before: false,
        beforeEach: false,
        describe: false,
        element: false,
        expect: false,
        it: false
      }
    },
    rules: {
      'no-template-curly-in-string': 'off',
      'vue/multi-word-component-names': 'off'
    }
  }
]
