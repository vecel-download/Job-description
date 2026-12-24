'use strict';

// Vercel serverless entry point for /api.
// The whole Express app is exported so that a catch-all route also works,
// while the dedicated api/info.js and api/download.js functions keep the
// sub-routes independent of any rewrite configuration.
module.exports = require('../src/app');
