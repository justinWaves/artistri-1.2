/**
 * ESLint config for Artistrí Expo / React Native app.
 */
module.exports = {
  root: true,
  extends: ['expo'],
  ignorePatterns: ['node_modules', '.expo', '.turbo', 'dist', 'build'],
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
  },
};
