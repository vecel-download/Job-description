'use strict';

const { loadEnvFile } = require('../src/lib/load-env');

loadEnvFile();

const express = require('express');
const downloadHandler = require('../src/handlers/download');

const app = express();
app.disable('x-powered-by');

// app.use matches every path, so this works regardless of whether the platform
// forwards the original path ("/api/download") or a rewritten one.
app.use(downloadHandler);

module.exports = app;
