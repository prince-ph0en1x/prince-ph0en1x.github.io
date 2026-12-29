import { site } from '../data/site';
import { allPages } from '../lib/content';
export const GET = async () => {
  const urls = ['/', '/contact/', ...(await allPages()).filter((p) => !p.data.noindex).map((p) => p.data.permalink)].sort();
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${new URL(u, site.url).href}</loc></url>`).join('')}</urlset>`);
};
