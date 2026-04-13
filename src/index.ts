import 'dotenv/config';
import OpenAI from 'openai';
import { generateDailyReport } from './report';
import { startScheduler } from './scheduler';

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com/beta',
});

async function testConnection(): Promise<void> {
  console.log('\n🧪 Testing Deepseek API connection...\n');
  try {
    const message = await client.chat.completions.create({
      model: 'deepseek-chat',
      max_tokens: 100,
      messages: [
        {
          role: 'user',
          content: 'Say "API connection successful" in exactly these words.',
        },
      ],
    });

    const response = message.choices[0].message.content || '';
    if (response.includes('API connection successful')) {
      console.log('✅ Deepseek API connection test passed!\n');
    } else {
      console.log('⚠️  Unexpected response:', response);
    }
  } catch (error) {
    console.error('❌ API connection failed:', error);
    process.exit(1);
  }
}

function showHelp(): void {
  console.log(`
📰 AI News Aggregator CLI

Usage:
  npx tsx src/index.ts [COMMAND] [OPTIONS]

Commands:
  --generate              Generate daily report immediately
  --schedule <cron>       Start scheduler with cron expression (e.g., "0 8 * * *")
  --test                  Test API connection
  --help                  Show this help message

Examples:
  npx tsx src/index.ts --generate
  npx tsx src/index.ts --schedule "0 8 * * *"  (Run daily at 8 AM)
  npx tsx src/index.ts --test

For cron expression help, visit: https://crontab.guru/
`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help')) {
    showHelp();
    return;
  }

  // Check for API key
  if (!process.env.DEEPSEEK_API_KEY) {
    console.error('❌ Error: DEEPSEEK_API_KEY environment variable not set');
    console.error('Create a .env file with: DEEPSEEK_API_KEY=your_key_here');
    process.exit(1);
  }

  if (args.includes('--generate')) {
    await generateDailyReport();
  } else if (args.includes('--test')) {
    await testConnection();
  } else if (args.includes('--schedule')) {
    const cronIndex = args.indexOf('--schedule');
    const cronExpression = args[cronIndex + 1];

    if (!cronExpression) {
      console.error('❌ Error: Please provide a cron expression after --schedule');
      console.error('Example: npx tsx src/index.ts --schedule "0 8 * * *"');
      process.exit(1);
    }

    await startScheduler(cronExpression);
  } else {
    console.error('❌ Unknown command. Use --help for usage information.');
    process.exit(1);
  }
}

main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
