'use strict';

const express = require('express');
const newsHandler = require('../src/handlers/news');

const app = express();
app.disable('x-powered-by');

// app.use matches every path, so this works regardless of whether the platform
// forwards the original path ("/api/news") or a rewritten one.
app.use(newsHandler);

module.exports = app;
