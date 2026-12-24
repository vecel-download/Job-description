'use strict';

(function () {
  const $ = (selector) => document.querySelector(selector);

  const state = {
    items: [],
    topic: 'all',
    loading: false
  };

  const TOPIC_LABEL = { mac: 'Apple', crypto: 'Crypto' };

  function relativeTime(iso) {
    const timestamp = Date.parse(iso);
    if (Number.isNaN(timestamp)) return '';

    const minutes = Math.round((Date.now() - timestamp) / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} h ago`;

    const days = Math.round(hours / 24);
    if (days < 7) return `${days} d ago`;

    return new Date(timestamp).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function absoluteTime(iso) {
    const timestamp = Date.parse(iso);
    return Number.isNaN(timestamp) ? '' : new Date(timestamp).toLocaleString();
  }

  function buildCard(item) {
    const article = document.createElement('article');
    article.className = 'news-card';

    if (item.image) {
      const thumb = document.createElement('div');
      thumb.className = 'news-thumb';

      const image = document.createElement('img');
      image.src = item.image;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => thumb.classList.add('news-thumb-empty'));

      thumb.append(image);
      article.append(thumb);
    }

    const body = document.createElement('div');
    body.className = 'news-body';

    const meta = document.createElement('p');
    meta.className = 'news-meta';

    const tag = document.createElement('span');
    tag.className = `news-tag news-tag-${item.topic}`;
    tag.textContent = TOPIC_LABEL[item.topic] || item.topic;

    const source = document.createElement('span');
    source.className = 'news-source';
    source.textContent = item.source;

    meta.append(tag, source);

    if (item.publishedAt) {
      const time = document.createElement('time');
      time.dateTime = item.publishedAt;
      time.title = absoluteTime(item.publishedAt);
      time.textContent = relativeTime(item.publishedAt);
      meta.append(time);
    }

    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = item.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.title;
    heading.append(link);

    body.append(meta, heading);

    if (item.summary) {
      const summary = document.createElement('p');
      summary.className = 'news-summary';
      summary.textContent = item.summary;
      body.append(summary);
    }

    article.append(body);
    return article;
  }

  function visibleItems() {
    return state.topic === 'all'
      ? state.items
      : state.items.filter((item) => item.topic === state.topic);
  }

  function render() {
    const grid = $('#news-grid');
    const items = visibleItems();

    grid.innerHTML = '';
    grid.setAttribute('aria-busy', 'false');

    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'news-empty';
      empty.textContent = state.loading
        ? 'Loading headlines...'
        : 'No headlines are available for this topic right now.';
      grid.append(empty);
    } else {
      const fragment = document.createDocumentFragment();
      for (const item of items) fragment.append(buildCard(item));
      grid.append(fragment);
    }

    $('#visible-count').textContent = `${items.length} ${items.length === 1 ? 'story' : 'stories'}`;

    for (const tab of document.querySelectorAll('.tab')) {
      const active = tab.dataset.topic === state.topic;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    }
  }

  function renderSources(topics) {
    const list = $('#news-sources');
    list.innerHTML = '';

    for (const topic of topics || []) {
      for (const source of topic.sources || []) {
        const li = document.createElement('li');

        const label = document.createElement('span');
        label.className = 'source-name';
        label.textContent = `${source.name} - ${TOPIC_LABEL[topic.topic] || topic.topic}`;

        const status = document.createElement('span');
        status.className = source.ok ? 'source-ok' : 'source-fail';
        status.textContent = source.ok ? 'Available' : 'Temporarily unavailable';

        li.append(label, status);
        list.append(li);
      }
    }
  }

  async function load(forceRefresh) {
    if (state.loading) return;
    state.loading = true;
    $('#refresh-btn').disabled = true;
    render();

    try {
      const url = forceRefresh ? '/api/news?refresh=1' : '/api/news';
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);

      const payload = await response.json();
      state.items = payload.items || [];

      const mode = $('#feed-mode');
      if (payload.mode === 'live') {
        mode.textContent = `Live feeds - ${payload.total} stories`;
      } else if (payload.mode === 'partial') {
        mode.textContent = `Partial live feeds - ${payload.total} stories`;
      } else {
        mode.textContent = 'Feeds unavailable - showing reference sources';
      }
      mode.classList.toggle('badge-warn', payload.mode !== 'live');

      const updated = $('#feed-updated');
      updated.textContent = `Updated ${relativeTime(payload.fetchedAt)}`;
      updated.title = absoluteTime(payload.fetchedAt);

      const notice = $('#news-notice');
      if (payload.mode === 'live') {
        notice.hidden = true;
      } else {
        notice.hidden = false;
        notice.textContent = payload.mode === 'partial'
          ? 'Some live feeds could not be reached. Topics without a live feed show direct links to the official newsrooms instead.'
          : 'The live feeds could not be reached. Direct links to the official newsrooms are shown instead.';
      }

      renderSources(payload.topics);
    } catch (error) {
      state.items = [];
      $('#feed-mode').textContent = 'Feed error';
      $('#news-notice').hidden = false;
      $('#news-notice').textContent = `Could not load the news feed: ${error.message}`;
    } finally {
      state.loading = false;
      $('#refresh-btn').disabled = false;
      render();
    }
  }

  function boot() {
    for (const tab of document.querySelectorAll('.tab')) {
      tab.addEventListener('click', () => {
        state.topic = tab.dataset.topic;
        render();
      });
    }

    $('#refresh-btn').addEventListener('click', () => load(true));
    render();
    load(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
