/**
 * Base ESLint config for Artistrí packages.
 * Intentionally minimal — apps extend this and add framework rules.
 */
module.exports = {
  root: true,
  env: {
    es2022: true,
    node: true,
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  ignorePatterns: ['node_modules', 'dist', 'build', '.next', '.expo', '.turbo'],
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
    'prefer-const': 'error',
  },
};
