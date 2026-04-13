import axios from 'axios';

export interface RSSSource {
  name: string;
  url: string;
}

export const RSS_SOURCES: RSSSource[] = [
  { name: '少数派', url: 'https://sspai.com/feed' },
  { name: '极客公园', url: 'https://www.geekpark.net/rss' },
  { name: 'Hacker News AI', url: 'https://hnrss.org/newest?q=AI&count=30' },
];

export async function fetchRSS(source: RSSSource): Promise<{ source: RSSSource; content: string }> {
  try {
    const response = await axios.get(source.url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)',
      },
    });
    return { source, content: response.data };
  } catch (error) {
    console.error(`❌ Failed to fetch ${source.name}: ${error instanceof Error ? error.message : String(error)}`);
    return { source, content: '' };
  }
}

export async function fetchAllRSS(): Promise<Array<{ source: RSSSource; content: string }>> {
  console.log(`📡 Fetching RSS feeds from ${RSS_SOURCES.length} sources...`);
  const results = await Promise.all(RSS_SOURCES.map(source => fetchRSS(source)));
  const validResults = results.filter(r => r.content);
  console.log(`✅ Successfully fetched ${validResults.length}/${RSS_SOURCES.length} sources`);
  return validResults;
}
