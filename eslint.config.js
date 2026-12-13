import js from '@eslint/js';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist/**', 'node_modules/**', '.npm-cache/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    languageOptions: {
      globals: Object.fromEntries(
        ['window','document','console','setInterval','clearInterval','navigator','URL','Blob','performance','MutationObserver','fetch'].map((key) => [key, 'readonly']),
      ),
    },
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
);
