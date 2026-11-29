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

export async function GET() {
  try {
    const response = await fetch('https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en', {
      headers: { 'User-Agent': 'H-P-News/1.0 (headlines reader)' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`News feed returned ${response.status}`);
    const xml = await response.text();
    const articles = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)]
      .map(([, item]) => ({
        title: tag(item, 'title'),
        url: tag(item, 'link'),
        publishedAt: tag(item, 'pubDate'),
        source: tag(item, 'source') || 'Google News',
        description: tag(item, 'description').slice(0, 280),
      }))
      .filter((article) => article.title && article.url)
      .slice(0, 30);
    if (!articles.length) throw new Error('The news feed did not contain any articles.');
    return NextResponse.json({ articles, updatedAt: new Date().toISOString() }, {
      headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error('Unable to load headlines:', error);
    return NextResponse.json({ error: 'Headlines are temporarily unavailable. Please try again shortly.' }, { status: 502 });
  }
}
