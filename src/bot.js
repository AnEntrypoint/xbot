import { getUserActivity } from './services/github.js';
import { postTweet } from './services/twitter.js';
import { generateSummary, generateFallbackSummary } from './services/summarizer.js';
import logger from './services/logger.js';
import dotenv from 'dotenv';

dotenv.config();

export async function runDailyBot() {
  const username = process.env.GITHUB_USERNAME || 'AnEntrypoint';

  logger.info(`Starting daily bot run for user: ${username}`);

  try {
    logger.info('Fetching GitHub activity...');
    const activities = await getUserActivity(username);

    logger.info('Activity fetched:', {
      commits: activities.commits.length,
      pullRequests: activities.pullRequests.length,
      issues: activities.issues.length,
      stars: activities.stars.length,
      repos: activities.repos.length,
    });

    let summary;
    if (process.env.OPENAI_API_KEY) {
      logger.info('Generating AI summary...');
      summary = await generateSummary(activities, username);
    } else {
      logger.info('Using fallback summary (no OpenAI key)...');
      summary = generateFallbackSummary(activities, username);
    }

    logger.info('Summary generated:', summary);

    logger.info('Posting to X/Twitter...');
    const result = await postTweet(summary);

    logger.info('Successfully posted to X/Twitter', {
      tweetId: Array.isArray(result) ? result.map(t => t.data.id) : result.data.id,
    });

    return { success: true, summary, result };
  } catch (error) {
    logger.error('Error in daily bot run:', error);
    throw error;
  }
}

export async function testBot() {
  const username = process.env.GITHUB_USERNAME || 'AnEntrypoint';

  console.log(`\n🔍 Testing bot for user: ${username}\n`);

  try {
    console.log('📊 Fetching GitHub activity...');
    const activities = await getUserActivity(username);

    console.log('\n✅ GitHub activity fetched:');
    console.log(`  - Commits: ${activities.commits.reduce((acc, push) => acc + push.commits.length, 0)}`);
    console.log(`  - Pull Requests: ${activities.pullRequests.length}`);
    console.log(`  - Issues: ${activities.issues.length}`);
    console.log(`  - Stars: ${activities.stars.length}`);
    console.log(`  - New Repos: ${activities.repos.length}`);

    let summary;
    if (process.env.OPENAI_API_KEY) {
      console.log('\n🤖 Generating AI summary...');
      summary = await generateSummary(activities, username);
    } else {
      console.log('\n📝 Using fallback summary (no OpenAI key configured)...');
      summary = generateFallbackSummary(activities, username);
    }

    console.log('\n📢 Generated Tweet:');
    console.log('-------------------');
    console.log(summary);
    console.log('-------------------');
    console.log(`Character count: ${summary.length}/280`);

    return { activities, summary };
  } catch (error) {
    console.error('\n❌ Error during test:', error.message);
    throw error;
  }
}