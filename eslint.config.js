// @ts-check
import antfu from '@antfu/eslint-config'

export default antfu(
  {
    vue: false,
    react: false,
    astro: false,
    formatters: {
      markdown: false,
    },
    ignores: [
      'src/components/ui/**',
      'pages/**',
      'script/markdown-typography.ts',
    ],
  },
  {
    rules: {
      'no-labels': 'off',
      'no-lone-blocks': 'off',
      'no-restricted-syntax': 'off',
      'node/prefer-global/buffer': 'off',
      'node/prefer-global/process': 'off',
      'prefer-rest-params': 'off',
      'symbol-description': 'off',
      'ts/ban-types': 'off',
      'ts/no-invalid-this': 'off',
      'ts/no-unnecessary-type-constraint': 'off',
    },
  },
)
