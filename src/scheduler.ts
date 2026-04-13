import Cron from 'croner';
import dayjs from 'dayjs';
import { generateDailyReport } from './report';

export async function startScheduler(cronExpression: string): Promise<void> {
  console.log(`\n⏰ Scheduler started with cron: "${cronExpression}"\n`);

  const job = new Cron(cronExpression, async () => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
    console.log(`📅 [${now}] Triggered by schedule...`);
    try {
      await generateDailyReport();
    } catch (error) {
      console.error('❌ Scheduled report failed:', error);
    }
  });

  // Keep the process running
  console.log('✅ Scheduler is running. Press Ctrl+C to stop.');
  console.log('(Next run will be at the scheduled time)\n');

  // Prevent the process from exiting
  process.on('SIGINT', () => {
    console.log('\n\n👋 Scheduler stopped.');
    process.exit(0);
  });

  // Keep-alive - do nothing, just let the scheduler run
  await new Promise(() => {
    /* never resolves */
  });
}
