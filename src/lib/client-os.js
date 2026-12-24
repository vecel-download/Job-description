'use strict';

/**
 * Detect the operating system of the requesting client.
 *
 * An IP address cannot tell us which OS a visitor runs, so the platform is
 * derived from the request headers the browser actually sends
 * (User-Agent and the Sec-CH-UA-Platform client hint). All available signals
 * are checked together so a vague client hint cannot hide a Windows User-Agent.
 */
function headerValue(headers, name) {
  return String(headers[name] || '').replace(/"/g, '').trim();
}

function detectPlatform(value) {
  const source = String(value || '');
  if (!source) return '';
  if (/windows|win32|win64|wow64/i.test(source)) return 'Windows';
  if (/android/i.test(source)) return 'Android';
  if (/(iphone|ipad|ipod|\bios\b)/i.test(source)) return 'iOS';
  if (/mac os x|macintosh|macos/i.test(source)) return 'macOS';
  if (/cros|chrome os/i.test(source)) return 'ChromeOS';
  if (/linux|x11/i.test(source)) return 'Linux';
  return '';
}

function detectClient(req) {
  const headers = req.headers || {};
  const userAgent = headerValue(headers, 'user-agent');
  const proxied = headerValue(headers, 'x-client-platform') || headerValue(headers, 'x-forwarded-platform');
  const clientHint = headerValue(headers, 'sec-ch-ua-platform');

  const platform =
    detectPlatform(proxied) ||
    detectPlatform(clientHint) ||
    detectPlatform(userAgent) ||
    'Unknown';

  const isWindows = platform === 'Windows';

  return {
    platform,
    isWindows,
    format: isWindows ? 'zip' : 'rar',
    signature: [proxied, clientHint, userAgent].filter(Boolean).join(' | ') || 'unknown',
    userAgent
  };
}

module.exports = { detectClient };
