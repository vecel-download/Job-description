'use strict';

const express = require('express');
const infoHandler = require('../src/handlers/info');

const app = express();
app.disable('x-powered-by');

// app.use matches every path, so this works regardless of whether the platform
// forwards the original path ("/api/info") or a rewritten one.
app.use(infoHandler);

module.exports = app;
