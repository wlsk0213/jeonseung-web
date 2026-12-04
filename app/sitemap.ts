import type { MetadataRoute } from 'next';
import { services } from '@/lib/services';
import { getAllInsights } from '@/lib/insights';
import { newsItems, newsIso } from '@/lib/news';
import { getAllPosts as getSanjaePosts } from '@/lib/sanjae';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://jeonseung.co.kr';
  // 산재보상전문센터 구역(/sanjae/) — 센터 첫 화면은 가장 최근 글 날짜
  const sj = getSanjaePosts();
  const sjNewest = sj.map((p) => p.updated ?? p.date).sort().pop();
  return [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/members/`, priority: 0.8 },
    { url: `${base}/news/`, priority: 0.6 },
    ...newsItems.map((n) => ({ url: `${base}/news/${n.slug}/`, lastModified: newsIso(n.date), priority: 0.6 })),
    { url: `${base}/press/`, priority: 0.7 },
    { url: `${base}/hrnews/`, priority: 0.6 },
    { url: `${base}/contact/`, priority: 0.7 },
    { url: `${base}/consultation/`, lastModified: '2026-11-20', priority: 0.8 },
    { url: `${base}/privacy/`, lastModified: '2026-11-20', priority: 0.3 },
    { url: `${base}/careers/`, lastModified: '2026-11-06', priority: 0.5 },
    ...services.map((s) => ({ url: `${base}/services/${s.slug}/`, priority: 0.9 })),
    { url: `${base}/sanjae/`, lastModified: sjNewest, priority: 0.9 },
    ...sj.map((p) => ({ url: `${base}/sanjae/posts/${p.slug}/`, lastModified: p.updated ?? p.date, priority: 0.8 })),
    { url: `${base}/insights/`, priority: 0.8 },
    ...getAllInsights().map((p) => ({
      url: `${base}/insights/${p.slug}/`,
      lastModified: p.updated ?? p.date,
      priority: 0.8,
    })),
  ];
}
