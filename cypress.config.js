import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://127.0.0.1:8000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1440,
    viewportHeight: 900,
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,
    screenshotOnRunFailure: true,
    screenshotsFolder: 'Evidence_PreLab/screenshots',
    video: true,
    videosFolder: 'Evidence_PreLab/videos',
    videoCompression: 32,
    trashAssetsBeforeRuns: true,
    setupNodeEvents(on, config) {
      return config;
    },
  },
});
