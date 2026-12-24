'use strict';

const { loadEnvFile } = require('./lib/load-env');

loadEnvFile();

const app = require('./app');

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Christmas Holiday Portal listening on http://localhost:${port}`);
});
