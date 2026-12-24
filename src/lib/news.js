'use strict';

const { XMLParser } = require('fast-xml-parser');
const { SOURCES, FALLBACK_ITEMS } = require('../data/news-sources');

const CACHE_TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 16000;
const MAX_ITEMS_PER_SOURCE = 8;
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
  textNodeName: '#text',
  processEntities: true
});

function decodeEntities(value) {
  return String(value || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      try { return Number.isFinite(code) ? String.fromCodePoint(code) : ''; }
      catch { return ''; }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      try { return Number.isFinite(code) ? String.fromCodePoint(code) : ''; }
      catch { return ''; }
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&rsquo;/gi, '\u2019')
    .replace(/&lsquo;/gi, '\u2018')
    .replace(/&rdquo;/gi, '\u201D')
    .replace(/&ldquo;/gi, '\u201C')
    .replace(/&ndash;/gi, '\u2013')
    .replace(/&mdash;/gi, '\u2014')
    .replace(/&hellip;/gi, '\u2026')
    .replace(/&zwnj;/gi, '')
    .replace(/&zwj;/gi, '')
    .replace(/&shy;/gi, '');
}

// Warm serverless instances reuse this cache, so repeated visits stay fast.
const cache = new Map();

function asArray(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function textOf(node) {
  if (node === undefined || node === null) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (typeof node === 'object') return textOf(node['#text']);
  return '';
}

function stripHtml(value) {
  return decodeEntities(
    String(value || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function safeUrl(value) {
  try {
    const url = new URL(String(value));
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function extractLink(node) {
  const candidates = asArray(node.link).concat(asArray(node.guid));

  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      const href = safeUrl(candidate);
      if (href) return href;
    } else if (candidate && typeof candidate === 'object') {
      const href = safeUrl(candidate['@_href'] || candidate['#text']);
      if (href) return href;
    }
  }

  return '';
}

function extractImage(node) {
  const groups = [node.enclosure, node['media:content'], node['media:thumbnail'], node['itunes:image']];

  for (const group of groups) {
    for (const entry of asArray(group)) {
      const candidate = typeof entry === 'object' && entry !== null ? entry['@_url'] : entry;
      const url = safeUrl(candidate);
      if (url) return url;
    }
  }

  // Last resort: an <img> tag inside the HTML description.
  const match = /<img[^>]+src=["']([^"']+)["']/i.exec(String(node.description || node['content:encoded'] || ''));
  return match ? safeUrl(match[1]) : '';
}

function extractDate(node) {
  const raw = textOf(node.pubDate) || textOf(node.published) || textOf(node.updated) || textOf(node['dc:date']);
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function parseFeed(xml, source) {
  const doc = parser.parse(xml);
  const channel = doc.rss && doc.rss.channel ? doc.rss.channel : null;
  const rdf = doc['rdf:RDF'] || null;
  const entries = channel ? asArray(channel.item) : rdf ? asArray(rdf.item) : asArray(doc.feed && doc.feed.entry);

  const feedTitle = stripHtml(
    textOf(channel && channel.title) || textOf(rdf && rdf.channel && rdf.channel.title) || textOf(doc.feed && doc.feed.title)
  );

  const items = [];

  for (const entry of entries.slice(0, MAX_ITEMS_PER_SOURCE)) {
    const title = stripHtml(textOf(entry.title));
    const link = extractLink(entry);
    if (!title || !link) continue;

    const summary = stripHtml(
      textOf(entry.description) || textOf(entry.summary) || textOf(entry['content:encoded']) || textOf(entry.content)
    ).slice(0, 240);

    items.push({
      topic: source.topic,
      source: source.name || feedTitle,
      title,
      link,
      summary,
      image: extractImage(entry) || null,
      publishedAt: extractDate(entry)
    });
  }

  return items;
}

async function fetchSource(source) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(source.url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'user-agent': USER_AGENT,
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
      }
    });

    if (!response.ok) {
      return { source, ok: false, error: `HTTP ${response.status}`, items: [] };
    }

    const xml = await response.text();
    return { source, ok: true, error: null, items: parseFeed(xml, source) };
  } catch (error) {
    const reason = error.name === 'AbortError' ? 'Request timed out' : error.message;
    return { source, ok: false, error: reason, items: [] };
  } finally {
    clearTimeout(timer);
  }
}

function sortByDateDescending(items) {
  return items.slice().sort((a, b) => {
    const left = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const right = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return right - left;
  });
}

/** The same story can be syndicated by several feeds, so keep the first copy. */
function dedupeByLink(items) {
  const seen = new Set();

  return items.filter((item) => {
    const key = item.link.replace(/[?#].*$/, '').replace(/\/+$/, '').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function loadTopic(topic, { refresh = false } = {}) {
  const cached = cache.get(topic);
  if (!refresh && cached && cached.expiresAt > Date.now()) return cached.payload;

  const sources = SOURCES.filter((source) => source.topic === topic);
  const results = await Promise.all(sources.map(fetchSource));
  const liveItems = dedupeByLink(results.flatMap((result) => result.items));

  const payload = liveItems.length
    ? {
        topic,
        mode: 'live',
        items: sortByDateDescending(liveItems),
        sources: results.map((result) => ({
          name: result.source.name,
          url: result.source.homepage,
          ok: result.ok,
          error: result.error
        }))
      }
    : {
        topic,
        mode: 'fallback',
        items: FALLBACK_ITEMS.filter((item) => item.topic === topic),
        sources: results.map((result) => ({
          name: result.source.name,
          url: result.source.homepage,
          ok: false,
          error: result.error
        }))
      };

  const ttl = payload.mode === 'live' ? CACHE_TTL_MS : 60 * 1000;
  cache.set(topic, { expiresAt: Date.now() + ttl, payload });
  return payload;
}

function overallMode(payloads) {
  const liveCount = payloads.filter((payload) => payload.mode === 'live').length;
  if (liveCount === payloads.length) return 'live';
  if (liveCount > 0) return 'partial';
  return 'fallback';
}

/** Load every topic (or a single one) and merge the result for the news API. */
async function getNews(topic, options = {}) {
  const topics = topic ? [topic] : ['mac', 'crypto'];
  const payloads = await Promise.all(topics.map((name) => loadTopic(name, options)));
  const items = sortByDateDescending(payloads.flatMap((payload) => payload.items));

  return {
    mode: overallMode(payloads),
    total: items.length,
    items,
    topics: payloads.map((payload) => ({
      topic: payload.topic,
      mode: payload.mode,
      count: payload.items.length,
      sources: payload.sources
    })),
    fetchedAt: new Date().toISOString()
  };
}

module.exports = { getNews, TOPICS: ['mac', 'crypto'] };
