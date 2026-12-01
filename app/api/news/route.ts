import { getServerSupabase } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const revalidate = 300;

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

async function persistArticles(articles: Array<Record<string, string>>) {
  const db = getServerSupabase(true);
  if (!db || articles.length === 0) return;
  try {
    const rows = articles.map((article) => ({
      url: article.url,
      title: article.title,
      source: article.source,
      description: article.description,
      published_at: article.publishedAt || null,
      fetched_at: new Date().toISOString(),
    }));
    const { error } = await db.from('news_articles').upsert(rows, { onConflict: 'url' });
    if (error) console.error('Could not cache headlines in Supabase:', error.message);
  } catch (error) {
    console.error('Could not persist headlines:', error);
  }
}

async function readCachedArticles() {
  const db = getServerSupabase(true);
  if (!db) return [];
  try {
    const { data, error } = await db.from('news_articles')
      .select('title,url,published_at,source,description')
      .order('published_at', { ascending: false }).limit(30);
    if (error) {
      console.error('Could not read cached headlines:', error.message);
      return [];
    }
    return (data ?? []).map((row) => ({ ...row, publishedAt: row.published_at ?? '' }));
  } catch (error) {
    console.error('Could not read saved headlines:', error);
    return [];
  }
}

export async function GET() {
  try {
    const response = await fetch('https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en', {
      headers: { 'User-Agent': 'H-P-News/1.0 (headlines reader)' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`News feed returned ${response.status}`);
    const xml = await response.text();
    const itemPattern = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
    const items: string[] = [];
    let itemMatch: RegExpExecArray | null;
    while ((itemMatch = itemPattern.exec(xml)) !== null) {
      items.push(itemMatch[1]);
      if (items.length >= 30) break;
    }
    const articles = items
      .map((item) => ({
        title: tag(item, 'title'),
        url: tag(item, 'link'),
        publishedAt: tag(item, 'pubDate'),
        source: tag(item, 'source') || 'Google News',
        description: tag(item, 'description').slice(0, 280),
      }))
      .filter((article) => article.title && article.url);
    if (!articles.length) throw new Error('The news feed did not contain any articles.');
    await persistArticles(articles);
    return NextResponse.json({ articles, updatedAt: new Date().toISOString(), stored: !!getServerSupabase(true) }, {
      headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error('Unable to fetch current headlines:', error);
    const cached = await readCachedArticles();
    if (cached.length) return NextResponse.json({ articles: cached, updatedAt: new Date().toISOString(), cached: true }, {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' },
    });
    return NextResponse.json({ error: 'Headlines are temporarily unavailable. Please try again shortly.' }, { status: 502 });
  }
}
