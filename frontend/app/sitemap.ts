import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://piedmont-two.vercel.app';

  const routes = [
    '',
    '/dashboard',
    '/equities',
    '/equities/companies',
    '/screener',
    '/portfolio',
    '/replay',
    '/macro',
    '/commodities',
    '/calendar',
    '/watchlist',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  const topics = [
    'rbi-repo-rate',
    'reverse-repo',
    'standing-deposit-facility',
    'wpi-inflation',
    'iip-growth',
    'fii-flows-mtd',
    'dii-flows-mtd',
    'govt-borrowing',
    'current-account',
    'next-rbi-mpc',
    'next-event',
    'gdp-growth',
    'cpi-inflation',
    'interest-rate',
    'forex-reserves',
    'fiscal-deficit',
    'manufacturing-pmi',
    'gold',
    'crude-oil',
    'silver',
    'copper',
    'usd-inr',
    '10y-gsec',
  ];

  const topicRoutes = topics.map((slug) => ({
    url: `${baseUrl}/learn/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...routes, ...topicRoutes];
}
