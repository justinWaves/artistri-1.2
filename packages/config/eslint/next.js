/**
 * ESLint config for the Artistrí Next.js web app.
 * Uses next/core-web-vitals (provided by eslint-config-next in the web app).
 */
module.exports = {
  root: true,
  extends: ['next/core-web-vitals'],
  ignorePatterns: ['node_modules', '.next', '.turbo', 'dist'],
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
    // Editorial copy uses apostrophes/quotes; escaping them harms readability.
    'react/no-unescaped-entities': 'off',
  },
};
