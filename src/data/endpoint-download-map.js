'use strict';

/**
 * The endpoint -> file-name map lives in the ENDPOINT_DOWNLOAD_MAP env var
 * (see .env), so there is a single source of truth for it.
 */
function parseMap(raw) {
  if (!raw) return null;
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  return parsed && typeof parsed === 'object' ? parsed : null;
}

function loadEndpointDownloadMap() {
  return parseMap(process.env.ENDPOINT_DOWNLOAD_MAP) || {};
}

function downloadFilename(endpointId, isWindows, fallbackBase) {
  const map = loadEndpointDownloadMap();
  const entry = map[String(endpointId || '').toUpperCase()];
  if (entry && typeof entry === 'object') {
    const filename = isWindows ? entry.windows : entry.default;
    if (filename) return filename;
  }
  if (typeof entry === 'string' && entry) return entry;
  return `${fallbackBase}.${isWindows ? 'zip' : 'rar'}`;
}

module.exports = { loadEndpointDownloadMap, downloadFilename };
