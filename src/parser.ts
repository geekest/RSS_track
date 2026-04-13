import { parseStringPromise } from 'xml2js';
import dayjs from 'dayjs';

export interface Article {
  title: string;
  titleZh?: string;
  description?: string;
  summary?: string;
  link: string;
  pubDate: Date;
  source: string;
  category?: string;
  tags?: string[];
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeDate(dateStr: string): Date {
  // Handle various RSS date formats
  const parsed = dayjs(dateStr);
  return parsed.isValid() ? parsed.toDate() : new Date();
}

export async function parseRSSContent(content: string, source: string): Promise<Article[]> {
  try {
    const parsed = await parseStringPromise(content);
    const items = parsed.rss?.channel?.[0]?.item || [];

    return items
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((item: Record<string, any>) => {
        const rawDesc = item.description?.[0] || '';
        const description = stripHtml(typeof rawDesc === 'string' ? rawDesc : rawDesc._ || '').slice(0, 200);
        return {
          title: item.title?.[0] || 'Untitled',
          link: item.link?.[0] || '',
          pubDate: normalizeDate(item.pubDate?.[0] || ''),
          source,
          ...(description ? { description } : {}),
        };
      })
      .filter((article: Article) => article.link && article.title); // Filter out invalid articles
  } catch (error) {
    console.error(`Error parsing RSS from ${source}: ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }
}

export function filterRecent24Hours(articles: Article[]): Article[] {
  const oneDayAgo = dayjs().subtract(1, 'day');

  return articles.filter(article => dayjs(article.pubDate).isAfter(oneDayAgo));
}

export function sortByTime(articles: Article[]): Article[] {
  return [...articles].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}

export async function parseAllRSS(
  feeds: Array<{ source: { name: string }; content: string }>
): Promise<Article[]> {
  console.log('📄 Parsing RSS content...');
  const allArticles: Article[] = [];

  for (const feed of feeds) {
    const articles = await parseRSSContent(feed.content, feed.source.name);
    allArticles.push(...articles);
  }

  const recent = filterRecent24Hours(allArticles);
  const sorted = sortByTime(recent);

  console.log(`✅ Found ${sorted.length} articles from the last 24 hours`);
  return sorted;
}
