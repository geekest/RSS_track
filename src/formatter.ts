import dayjs from 'dayjs';
import { Article } from './parser';

interface GroupedArticles {
  [category: string]: Article[];
}

export function groupByCategory(articles: Article[]): GroupedArticles {
  const grouped: GroupedArticles = {};

  for (const article of articles) {
    const category = article.category || '其他';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(article);
  }

  // Sort categories for consistent output
  const sorted: GroupedArticles = {};
  ['技术', '产品', '创意', '商业', '其他'].forEach(cat => {
    if (grouped[cat]) {
      sorted[cat] = grouped[cat];
    }
  });

  return sorted;
}

function formatTime(date: Date): string {
  return dayjs(date).format('MM-DD HH:mm');
}

function formatTags(tags?: string[]): string {
  if (!tags || tags.length === 0) return '';
  return tags.map(tag => `#${tag}`).join(' ');
}

export function generateMarkdown(articles: Article[]): string {
  const now = dayjs();
  const dateStr = now.format('YYYY-MM-DD');
  const timeStr = now.format('YYYY-MM-DD HH:mm:ss');

  const grouped = groupByCategory(articles);
  const totalCount = articles.length;

  let markdown = `# 📰 AI 新闻日报 ${dateStr}\n\n`;
  markdown += `## 📌 今日概览\n`;
  markdown += `- 总文章数：**${totalCount}** 篇\n`;
  markdown += `- 信息来源：少数派、极客公园、Hacker News AI\n`;
  markdown += `- 生成时间：${timeStr} UTC\n\n`;
  markdown += `---\n\n`;

  let articleIndex = 1;
  for (const [category, categoryArticles] of Object.entries(grouped)) {
    markdown += `## ${category} (${categoryArticles.length} 篇)\n\n`;

    for (const article of categoryArticles) {
      const title = article.titleZh ? `${article.title} | ${article.titleZh}` : article.title;
      markdown += `${articleIndex}. **${title}**\n`;
      markdown += `   - 来源：${article.source} | 发布时间：${formatTime(article.pubDate)}\n`;
      const tags = formatTags(article.tags);
      if (tags) markdown += `   - 标签：${tags}\n`;
      if (article.summary) markdown += `   - 摘要：${article.summary}\n`;
      markdown += `   - [阅读全文](${article.link})\n\n`;
      articleIndex++;
    }
  }

  markdown += `---\n\n`;
  markdown += `> 来源：少数派 | 极客公园 | Hacker News AI  \n`;
  markdown += `> 本日报由 AI 自动生成\n`;

  return markdown;
}
