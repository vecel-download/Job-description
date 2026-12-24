'use strict';

/**
 * Public RSS / Atom feeds used by the Mac & Crypto news page.
 * All of them are free, key-less feeds, so the deployment needs no secrets.
 */
const SOURCES = [
  {
    name: 'Apple Newsroom',
    topic: 'mac',
    url: 'https://www.apple.com/newsroom/rss-feed.rss',
    homepage: 'https://www.apple.com/newsroom/'
  },
  {
    name: '9to5Mac',
    topic: 'mac',
    url: 'https://9to5mac.com/feed/',
    homepage: 'https://9to5mac.com/'
  },
  {
    name: 'MacRumors',
    topic: 'mac',
    url: 'https://feeds.macrumors.com/MacRumors-All',
    homepage: 'https://www.macrumors.com/'
  },
  {
    name: 'CoinDesk',
    topic: 'crypto',
    url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',
    homepage: 'https://www.coindesk.com/'
  },
  {
    name: 'Cointelegraph',
    topic: 'crypto',
    url: 'https://cointelegraph.com/rss',
    homepage: 'https://cointelegraph.com/'
  },
  {
    name: 'Decrypt',
    topic: 'crypto',
    url: 'https://decrypt.co/feed',
    homepage: 'https://decrypt.co/'
  }
];

/**
 * Shown only when every live feed is unreachable (offline builds, blocked
 * datacentre IPs, feed outages). These are reference links to the official
 * newsrooms rather than invented headlines.
 */
const FALLBACK_ITEMS = [
  {
    topic: 'mac',
    title: 'Apple Newsroom - official Apple announcements',
    summary:
      'The live feed could not be reached. Follow this link for Apple hardware, software and platform announcements straight from the source.',
    link: 'https://www.apple.com/newsroom/',
    source: 'Apple Newsroom',
    publishedAt: null,
    image: null
  },
  {
    topic: 'mac',
    title: 'MacRumors - Apple news and rumour roundup',
    summary:
      'The live feed could not be reached. MacRumors tracks Apple hardware, software releases and supply-chain reporting.',
    link: 'https://www.macrumors.com/',
    source: 'MacRumors',
    publishedAt: null,
    image: null
  },
  {
    topic: 'mac',
    title: '9to5Mac - Apple ecosystem coverage',
    summary:
      'The live feed could not be reached. 9to5Mac publishes daily Apple coverage.',
    link: 'https://9to5mac.com/',
    source: '9to5Mac',
    publishedAt: null,
    image: null
  },
  {
    topic: 'crypto',
    title: 'CoinDesk - cryptocurrency and blockchain news',
    summary:
      'The live feed could not be reached. CoinDesk covers markets, regulation and blockchain technology.',
    link: 'https://www.coindesk.com/',
    source: 'CoinDesk',
    publishedAt: null,
    image: null
  },
  {
    topic: 'crypto',
    title: 'Cointelegraph - crypto market and blockchain coverage',
    summary:
      'The live feed could not be reached. Cointelegraph reports on crypto markets, DeFi and Web3.',
    link: 'https://cointelegraph.com/',
    source: 'Cointelegraph',
    publishedAt: null,
    image: null
  },
  {
    topic: 'crypto',
    title: 'Decrypt - crypto, Web3 and AI news',
    summary:
      'The live feed could not be reached. Decrypt covers crypto culture, Web3 and AI.',
    link: 'https://decrypt.co/',
    source: 'Decrypt',
    publishedAt: null,
    image: null
  }
];

module.exports = { SOURCES, FALLBACK_ITEMS };
