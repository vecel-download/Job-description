'use strict';

const { getNews, TOPICS } = require('../lib/news');

/**
 * GET /api/news[?topic=mac|crypto]
 * Aggregated Mac/Apple and crypto headlines from public RSS feeds.
 * Falls back to official reference links when no feed can be reached.
 */
module.exports = async function newsHandler(req, res) {
  const requested = String((req.query && req.query.topic) || '').toLowerCase();
  const topic = TOPICS.includes(requested) ? requested : null;

  if (requested && !topic) {
    return res.status(400).json({
      error: 'INVALID_TOPIC',
      message: `topic must be one of: ${TOPICS.join(', ')}`
    });
  }

  try {
    const refresh = String((req.query && req.query.refresh) || '') === '1';
    const payload = await getNews(topic, { refresh });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(payload);
  } catch (error) {
    console.error('[news] failed to load feeds:', error);
    return res.status(500).json({ error: 'NEWS_UNAVAILABLE', message: error.message });
  }
};
