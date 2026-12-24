'use strict';

const path = require('path');
const express = require('express');
const { loadEnvFile } = require('./lib/load-env');

loadEnvFile();

const rootHandler = require('./handlers/root');
const infoHandler = require('./handlers/info');
const downloadHandler = require('./handlers/download');
const newsHandler = require('./handlers/news');
const { ENDPOINT_DOCS } = require('./data/endpoint-docs');

/**
 * Full Express application.
 *
 * Used directly by the local dev server (src/server.js) and by the Vercel
 * function at api/index.js, so both environments behave identically.
 * On Vercel the public/ directory is also served from the edge, but serving it
 * here keeps local development and any alternative hosting working too.
 */
function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', true);

  app.use((req, res, next) => {
    res.setHeader('Accept-CH', 'Sec-CH-UA-Platform');
    next();
  });

  app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

  app.get('/api', rootHandler);
  app.get('/api/info', infoHandler);
  app.get('/api/download', downloadHandler);
  app.get('/api/news', newsHandler);

  for (const doc of ENDPOINT_DOCS) {
    app.get(`/${doc.id}`, downloadHandler);
    app.get(`/api/${doc.id}`, downloadHandler);
  }

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'NOT_FOUND', path: req.originalUrl });
  });

  app.use((req, res) => {
    res.status(404).type('text/plain').send('Not found');
  });

  app.use((error, req, res, next) => {
    console.error('[app] unhandled error:', error);
    if (res.headersSent) return next(error);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: error.message });
  });

  return app;
}

module.exports = createApp();
module.exports.createApp = createApp;
