import fs from 'fs/promises';
import path from 'path';
import dayjs from 'dayjs';
import { fetchAllRSS } from './fetcher';
import { parseAllRSS } from './parser';
import { classifyAllArticles } from './ai';
import { generateMarkdown } from './formatter';

const OUTPUT_DIR = path.join(process.cwd(), 'Daily Output');

async function ensureOutputDir(): Promise<void> {
  try {
    await fs.mkdir(OUTPUT_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create output directory:', error);
    throw error;
  }
}

export async function generateDailyReport(): Promise<string> {
  console.log('\n🚀 Starting daily report generation...\n');

  try {
    // Step 1: Fetch RSS
    const feeds = await fetchAllRSS();
    if (feeds.length === 0) {
      throw new Error('No RSS feeds could be fetched');
    }

    // Step 2: Parse RSS
    const articles = await parseAllRSS(feeds);
    if (articles.length === 0) {
      console.log('⚠️  No articles found from the last 24 hours');
      return '';
    }

    // Step 3: Classify with AI
    const classified = await classifyAllArticles(articles);

    // Step 4: Format as Markdown
    const markdown = generateMarkdown(classified);

    // Step 5: Save to file
    await ensureOutputDir();
    const filename = dayjs().format('YYYY-MM-DD') + '.md';
    const filepath = path.join(OUTPUT_DIR, filename);
    await fs.writeFile(filepath, markdown, 'utf-8');

    console.log(`\n✅ Report successfully saved to: ${filepath}\n`);
    return filepath;
  } catch (error) {
    console.error('\n❌ Error generating report:', error);
    throw error;
  }
}
