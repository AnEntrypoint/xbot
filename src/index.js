import cron from 'node-cron';
import { runDailyBot, testBot } from './bot.js';
import logger from './services/logger.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

async function startScheduler() {
  const cronSchedule = process.env.CRON_SCHEDULE || '0 9 * * *';

  logger.info(`Bot scheduler starting with schedule: ${cronSchedule}`);
  console.log(`🤖 GitHub to X Bot Started`);
  console.log(`📅 Schedule: ${cronSchedule}`);
  console.log(`👤 Tracking: ${process.env.GITHUB_USERNAME || 'AnEntrypoint'}`);
  console.log(`\nPress Ctrl+C to stop\n`);

  cron.schedule(cronSchedule, async () => {
    console.log('\n⏰ Running scheduled bot...');
    try {
      await runDailyBot();
      console.log('✅ Bot run completed successfully');
    } catch (error) {
      console.error('❌ Bot run failed:', error.message);
    }
  });

  console.log('Running initial test to verify configuration...\n');
  try {
    await testBot();
    console.log('\n✅ Configuration test successful!');
  } catch (error) {
    console.error('\n❌ Configuration test failed:', error.message);
    console.log('\nPlease check your .env configuration');
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--test')) {
    console.log('🧪 Running in test mode (no tweet will be posted)...\n');
    try {
      await testBot();
      console.log('\n✅ Test completed successfully!');
    } catch (error) {
      console.error('\n❌ Test failed:', error);
      process.exit(1);
    }
  } else if (args.includes('--run-once')) {
    console.log('🚀 Running bot once...\n');
    try {
      await runDailyBot();
      console.log('\n✅ Bot run completed successfully!');
    } catch (error) {
      console.error('\n❌ Bot run failed:', error);
      process.exit(1);
    }
  } else {
    await startScheduler();
  }
}

process.on('SIGINT', () => {
  console.log('\n\n👋 Bot stopped gracefully');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  console.error('💥 Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  console.error('💥 Unhandled Rejection:', reason);
  process.exit(1);
});

main().catch((error) => {
  logger.error('Fatal error:', error);
  console.error('💥 Fatal error:', error);
  process.exit(1);
});