import { getServerSupabase } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const revalidate = 300;

const feeds: Record<string, string> = {
  all: '',
  left: '(politics OR government OR policy) (Guardian OR CNN OR MSNBC OR NPR)',
  right: '(politics OR government OR policy) (Fox News OR Wall Street Journal OR Daily Mail)',
  geography: '(geography OR countries OR maps OR climate OR world regions)',
  technology: '(technology OR artificial intelligence OR science OR cybersecurity)',
  education: '(education OR schools OR universities OR learning)',
};

function clean(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .trim();
}

function tag(item: string, name: string) {
  const match = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'));
  return match ? clean(match[1]) : '';
}

function isAllowed(article: { title: string; url: string; source: string }) {
  try {
    const host = new URL(article.url).hostname.toLowerCase().replace(/^www\./, '');
    return host !== 'nytimes.com' && !host.endsWith('.nytimes.com') &&
      !/new\s*york\s*times|nytimes\.com/i.test(`${article.source} ${article.title} ${host}`);
  } catch {
    return !/new\s*york\s*times|nytimes\.com/i.test(`${article.source} ${article.title} ${article.url}`);
  }
}

async function persistArticles(articles: Array<Record<string, string>>) {
  const db = getServerSupabase(true);
  if (!db || !articles.length) return;
  try {
    const rows = articles.map((article) => ({
      url: article.url, title: article.title, source: article.source,
      description: article.description, published_at: article.publishedAt || null,
      fetched_at: new Date().toISOString(),
    }));
    const { error } = await db.from('news_articles').upsert(rows, { onConflict: 'url' });
    if (error) console.error('Could not cache headlines:', error.message);
  } catch (error) { console.error('Could not persist headlines:', error); }
}

async function readCachedArticles(category: string, search: string) {
  const db = getServerSupabase(true);
  if (!db) return [];
  try {
    let query = db.from('news_articles').select('title,url,published_at,source,description').order('published_at', { ascending: false }).limit(80);
    if (category === 'technology') query = query.or('title.ilike.%technology%,title.ilike.%AI%,title.ilike.%science%');
    if (category === 'education') query = query.or('title.ilike.%education%,title.ilike.%school%,title.ilike.%university%');
    if (category === 'geography') query = query.or('title.ilike.%world%,title.ilike.%country%,title.ilike.%climate%,title.ilike.%map%');
    if (category === 'left' || category === 'right') query = query.or('title.ilike.%politic%,title.ilike.%government%,title.ilike.%policy%');
    if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    const { data, error } = await query;
    if (error) return [];
    return (data ?? []).map((row) => ({ ...row, publishedAt: row.published_at ?? '' })).filter(isAllowed).slice(0, 30);
  } catch { return []; }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const category = params.get('category') ?? 'all';
  const search = (params.get('q') ?? '').trim().replace(/[\u0000-\u001f]/g, '').slice(0, 100);
  if (!(category in feeds)) return NextResponse.json({ error: 'Unknown news filter.' }, { status: 400 });

  const query = [feeds[category], search].filter(Boolean).join(' ');
  const feedUrl = query
    ? `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`
    : 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en';
  try {
    const response = await fetch(feedUrl, {
      headers: { 'User-Agent': 'H-P-News/1.0 (headlines reader)' },
      next: { revalidate: 300 }, signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`News feed returned ${response.status}`);
    const xml = await response.text();
    const itemPattern = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
    const items: string[] = [];
    let itemMatch: RegExpExecArray | null;
    while ((itemMatch = itemPattern.exec(xml)) !== null && items.length < 60) items.push(itemMatch[1]);
    const articles = items.map((item) => ({
      title: tag(item, 'title'), url: tag(item, 'link'), publishedAt: tag(item, 'pubDate'),
      source: tag(item, 'source') || 'Google News', description: tag(item, 'description').slice(0, 280),
    })).filter((article) => article.title && article.url && isAllowed(article)).slice(0, 30);
    if (!articles.length) throw new Error('No matching stories in the news feed.');
    await persistArticles(articles);
    return NextResponse.json({ articles, updatedAt: new Date().toISOString(), category, search }, {
      headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error('Unable to fetch current headlines:', error);
    const cached = await readCachedArticles(category, search);
    if (cached.length) return NextResponse.json({ articles: cached, updatedAt: new Date().toISOString(), cached: true, category, search }, {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' },
    });
    return NextResponse.json({ error: 'Headlines are temporarily unavailable for this search. Try another topic or refresh.' }, { status: 502 });
  }
}
