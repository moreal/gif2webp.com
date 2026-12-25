import js from '@eslint/js'
import globals from 'globals'
import solid from 'eslint-plugin-solid/configs/v2'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'storybook-static'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    ...solid,
    files: ['src/**/*.{ts,tsx}', '.storybook/**/*.{ts,tsx}'],
  },
)
