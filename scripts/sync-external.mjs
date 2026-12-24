// 산재보상 전문센터 사이트·개인 블로그의 새 글을 빌드 직전에 모아 lib/external-auto.json에 쓴다(npm prebuild).
// 손으로 적은 lib/related-external.ts 목록이 우선이고, 거기 없는 글만 더해진다.
// 내 PC 빌드에서는 파일을 바꾸지 않는다(예약 배포의 git 상태를 깨끗하게 두려고). 직접 갱신: node scripts/sync-external.mjs --force
// 가져오기에 실패하면 이전 목록을 그대로 쓰고 빌드는 멈추지 않는다.
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'lib', 'external-auto.json');
const UA = { 'user-agent': 'jeonseung-web-sync/1.0 (+https://jeonseung.co.kr)' };

const decode = (s) =>
  String(s ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

// 워드프레스 카테고리 id → 인사이트 분류 이름
const WP_CAT = { 2: '산업안전·중대재해', 3: '산재보상', 4: '직장 내 괴롭힘' };
const slugOf = (u) => u.replace(/\/$/, '').split('/').pop();

async function get(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
}

async function fromBlog() {
  const posts = await (await get('https://blog.jinanomu.com/wp-json/wp/v2/posts?per_page=100&status=publish&_fields=title,link,date,categories')).json();
  return posts.map((p) => ({
    ch: 'blog',
    slug: slugOf(p.link),
    title: decode(p.title?.rendered),
    date: String(p.date).slice(0, 10),
    cats: [...new Set((p.categories || []).map((c) => WP_CAT[c] || '인사·노무 자문'))],
  }));
}

async function fromSanjae() {
  const xml = await (await get('https://sanjae.jinanomu.com/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => /\/posts\/[^/]+\/$/.test(u));
  const out = [];
  // 한 번에 5쪽씩 읽는다.
  for (let i = 0; i < urls.length; i += 5) {
    const pages = await Promise.all(urls.slice(i, i + 5).map(async (url) => [url, await (await get(url)).text()]));
    for (const [url, h] of pages) {
      const title = decode((h.match(/property="og:title" content="([^"]+)"/) || [])[1]);
      const date = decode((h.match(/property="article:published_time" content="([^"]+)"/) || [])[1]).slice(0, 10);
      if (title && /^\d{4}-\d{2}-\d{2}$/.test(date)) out.push({ ch: 'sanjae', slug: slugOf(url), title, date, cats: ['산재보상'] });
    }
  }
  return out;
}

async function main() {
  if (!process.env.CI && !process.argv.includes('--force')) {
    console.log('[sync-external] 내 PC 빌드 — 저장된 목록 사용');
    return;
  }
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : [];
  const results = await Promise.allSettled([fromBlog(), fromSanjae()]);
  const items = [];
  results.forEach((r, i) => {
    const ch = ['blog', 'sanjae'][i];
    const kept = prev.filter((p) => p.ch === ch);
    if (r.status === 'fulfilled' && r.value.length) {
      items.push(...r.value);
      console.log(`[sync-external] ${ch} ${r.value.length}편`);
    } else {
      items.push(...kept);
      console.warn(`[sync-external] ${ch} 가져오기 실패 → 이전 목록 ${kept.length}편 유지`, r.reason?.message ?? '');
    }
  });
  items.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  fs.writeFileSync(OUT, JSON.stringify(items, null, 1) + '\n');
}

main().catch((e) => console.warn('[sync-external] 실패, 이전 목록으로 빌드합니다:', e.message));
