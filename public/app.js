'use strict';

(function () {
  const $ = (selector) => document.querySelector(selector);

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function formatLongDate(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    return `${day} ${MONTHS[month - 1]} ${year}`;
  }

  function daysUntil(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(year, month - 1, day);
    return Math.round((target - today) / 86400000);
  }

  function countdownLabel(iso) {
    const days = daysUntil(iso);
    if (days > 1) return `${days} days to go`;
    if (days === 1) return 'Tomorrow';
    if (days === 0) return 'Today';
    if (days === -1) return 'Yesterday';
    return `${Math.abs(days)} days ago`;
  }

  function renderFacts(holiday) {
    const facts = holiday.keyFacts || [];
    const list = $('#facts');
    list.innerHTML = '';

    for (const fact of facts) {
      const row = document.createElement('div');
      row.className = 'fact';

      const dt = document.createElement('dt');
      dt.textContent = fact.label;

      const dd = document.createElement('dd');
      dd.textContent = fact.value;

      row.append(dt, dd);
      list.append(row);
    }
  }

  function renderList(selector, items) {
    const list = $(selector);
    if (!list) return;
    list.innerHTML = '';
    for (const item of items || []) {
      const li = document.createElement('li');
      li.textContent = item;
      list.append(li);
    }
  }

  function renderHoliday(holiday) {
    document.title = `${holiday.name} ${holiday.year} - Company Holiday Portal`;

    $('#badge-date').textContent = formatLongDate(holiday.date);
    $('#badge-weekday').textContent = holiday.weekday;
    $('#badge-countdown').textContent = countdownLabel(holiday.date);

    $('#summary').textContent = holiday.summary;
    $('#origin').textContent = holiday.origin;

    renderFacts(holiday);
    renderList('#traditions', holiday.traditions);
    renderList('#symbols', holiday.symbols);
    renderList('#office-notice', holiday.officeNotice);

    const tags = $('#also-known-as');
    tags.innerHTML = '';
    for (const alias of holiday.alsoKnownAs || []) {
      const li = document.createElement('li');
      li.textContent = alias;
      tags.append(li);
    }

    $('#greeting').textContent = (holiday.greetings || [])[0] || '';
  }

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

  function buildNewsCard(item) {
    const article = document.createElement('article');
    article.className = 'news-card';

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
    article.append(body);
    return article;
  }

  async function loadNewsPreview() {
    const grid = $('#news-preview-grid');
    const meta = $('#news-preview-meta');

    try {
      const response = await fetch('/api/news', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);

      const payload = await response.json();
      const items = payload.items || [];

      grid.innerHTML = '';
      if (!items.length) {
        meta.textContent = 'No headlines are available right now.';
        return;
      }

      const picked = ['mac', 'crypto']
        .flatMap((topic) => items.filter((item) => item.topic === topic).slice(0, 2));

      const fragment = document.createDocumentFragment();
      for (const item of picked) fragment.append(buildNewsCard(item));
      grid.append(fragment);

      meta.textContent = payload.mode === 'live'
        ? `Live headlines - updated ${relativeTime(payload.fetchedAt)}.`
        : payload.mode === 'partial'
          ? `Some live feeds loaded - updated ${relativeTime(payload.fetchedAt)}. Unavailable topics show official newsroom links.`
          : 'Live feeds are unavailable, so direct links to the official newsrooms are shown.';
    } catch (error) {
      meta.textContent = `Could not load the news preview: ${error.message}`;
    }
  }

  async function boot() {
    loadNewsPreview();

    try {
      const response = await fetch('/api/info', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);

      const info = await response.json();
      renderHoliday(info.holiday);
    } catch (error) {
      $('#summary').textContent = `Could not load holiday data: ${error.message}`;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
