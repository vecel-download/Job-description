'use strict';

const fs = require('fs');
const path = require('path');

const { findEndpointDoc } = require('../data/endpoint-docs');
const { downloadFilename } = require('../data/endpoint-download-map');
const { detectClient } = require('../lib/client-os');
const { fileBaseName } = require('../lib/document');

const PUBLIC_DIR = path.join(__dirname, '..', '..', 'public', 'docs');
const RETURN_DELAY_MS = 1600;
const FALLBACK_PATH = '/';

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

function scriptSafe(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function requestedDoc(req) {
  const query = req.query && (req.query.doc || req.query.alias);
  const fromQuery = findEndpointDoc(query);
  if (fromQuery) return fromQuery;

  const segments = String(req.path || '').split('/').filter(Boolean);
  for (let index = segments.length - 1; index >= 0; index -= 1) {
    const match = findEndpointDoc(segments[index]);
    if (match) return match;
  }

  return null;
}

function wantsRawDownload(req) {
  const raw = req.query && req.query.raw;
  if (raw !== undefined) return ['1', 'true', 'yes'].includes(String(raw).toLowerCase());

  const accept = String((req.headers && req.headers.accept) || '');
  return !accept.includes('text/html');
}

function rawDownloadUrl(req) {
  const [pathname, search = ''] = String(req.originalUrl || req.url || '/').split('?');
  const params = new URLSearchParams(search);
  params.set('raw', '1');
  return `${pathname}?${params.toString()}`;
}

function isDownloadPath(pathname) {
  const clean = String(pathname || '').replace(/\/+$/, '') || '/';
  if (clean === '/api/download') return true;
  const segments = clean.split('/').filter(Boolean);
  return Boolean(findEndpointDoc(segments[segments.length - 1]));
}

function callerTarget(req) {
  const referer = req.headers.referer || req.headers.referrer || '';
  if (!referer) return FALLBACK_PATH;

  let target;
  try {
    target = new URL(referer);
  } catch (error) {
    return FALLBACK_PATH;
  }

  if (target.protocol !== 'http:' && target.protocol !== 'https:') return FALLBACK_PATH;
  if (isDownloadPath(target.pathname)) return FALLBACK_PATH;
  return target.toString();
}

function returnPage({ href, filename, target }) {
  const safeHref = escapeHtml(href);
  const safeName = escapeHtml(filename);
  const safeTarget = escapeHtml(target);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Holiday document</title>
<style>
  body { font: 16px/1.5 "Segoe UI", sans-serif; margin: 0; min-height: 100vh;
         display: grid; place-items: center; background: #04211a; color: #eaf6f1; }
  main { max-width: 28rem; padding: 1.5rem; text-align: center; }
  p { margin: 0 0 0.8rem; }
  a { color: #35d39a; }
  iframe { display: none; }
</style>
</head>
<body>
<main>
  <p>Your holiday document <strong>${safeName}</strong> is downloading.</p>
  <p>Returning to the previous page.</p>
  <p>
    <a href="${safeHref}">Download again</a>
    &middot;
    <a id="back-link" href="${safeTarget}">Go back now</a>
  </p>
  <iframe src="${safeHref}" title="Holiday document download"></iframe>
</main>
<script>
  (function () {
    var fallback = ${scriptSafe(target)};
    var next = fallback;
    try {
      if (document.referrer) {
        var caller = new URL(document.referrer);
        if (caller.protocol === 'http:' || caller.protocol === 'https:') {
          next = caller.toString();
        }
      }
    } catch (error) {}
    var back = document.getElementById('back-link');
    if (back) back.setAttribute('href', next);
    setTimeout(function () {
      window.location.replace(next);
    }, ${RETURN_DELAY_MS});
  })();
</script>
</body>
</html>`;
}

const MIME_BY_EXTENSION = {
  '.zip': 'application/zip',
  '.rar': 'application/vnd.rar'
};

function contentTypeFor(filename) {
  return (
    MIME_BY_EXTENSION[path.extname(String(filename || '')).toLowerCase()] ||
    'application/octet-stream'
  );
}

function publicFilePath(filename) {
  // Only the base name from the download map is used, so a crafted value
  // cannot escape the public/docs directory.
  return path.join(PUBLIC_DIR, path.basename(String(filename || '')));
}

/**
 * Sends the holiday document for one link.
 * Browser visits start the download, then return to the caller page.
 * Direct file requests receive the file named by the endpoint download map,
 * served straight from public/docs.
 */
module.exports = async function downloadHandler(req, res) {
  const client = detectClient(req);
  const variant = requestedDoc(req);
  const filename = downloadFilename(
    variant && variant.id,
    client.isWindows,
    fileBaseName(variant)
  );

  try {
    if (!wantsRawDownload(req)) {
      const page = returnPage({
        href: rawDownloadUrl(req),
        filename,
        target: callerTarget(req)
      });

      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Length', Buffer.byteLength(page));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Robots-Tag', 'noindex');
      return res.status(200).end(page);
    }

    const filePath = publicFilePath(filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'DOCUMENT_NOT_FOUND', filename });
    }

    const payload = await fs.promises.readFile(filePath);

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', contentTypeFor(filename));
    res.setHeader('Content-Length', payload.length);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`
    );
    return res.status(200).end(payload);
  } catch (error) {
    console.error('[download] failed to send the holiday document:', error);
    return res.status(500).json({ error: 'DOCUMENT_BUILD_FAILED', message: error.message });
  }
};
