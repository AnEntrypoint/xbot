import { TwitterApi } from 'twitter-api-v2';
import dotenv from 'dotenv';

dotenv.config();

const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_SECRET,
});

const twitterClient = client.readWrite;

export async function postTweet(text) {
  try {
    const maxLength = 280;

    if (text.length <= maxLength) {
      const tweet = await twitterClient.v2.tweet(text);
      console.log('Tweet posted successfully:', tweet.data.id);
      return tweet;
    } else {
      const tweets = splitIntoThreads(text, maxLength);
      const thread = [];

      let lastTweetId = null;
      for (let i = 0; i < tweets.length; i++) {
        const tweetText = `${tweets[i]} ${i + 1}/${tweets.length}`;
        const tweetOptions = lastTweetId
          ? { text: tweetText, reply: { in_reply_to_tweet_id: lastTweetId } }
          : { text: tweetText };

        const tweet = await twitterClient.v2.tweet(tweetOptions);
        thread.push(tweet);
        lastTweetId = tweet.data.id;
        console.log(`Tweet ${i + 1}/${tweets.length} posted:`, tweet.data.id);
      }

      return thread;
    }
  } catch (error) {
    console.error('Error posting tweet:', error);
    throw error;
  }
}

function splitIntoThreads(text, maxLength) {
  const threadIndicatorLength = 10;
  const effectiveMaxLength = maxLength - threadIndicatorLength;

  const words = text.split(' ');
  const threads = [];
  let currentThread = '';

  for (const word of words) {
    if ((currentThread + ' ' + word).trim().length <= effectiveMaxLength) {
      currentThread = (currentThread + ' ' + word).trim();
    } else {
      if (currentThread) {
        threads.push(currentThread);
      }
      currentThread = word;
    }
  }

  if (currentThread) {
    threads.push(currentThread);
  }

  return threads;
}