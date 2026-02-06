# GitHub to X Daily Summary Bot

A bot that automatically posts daily summaries of GitHub activity to X (Twitter).

## Features

- 📊 Tracks GitHub activity (commits, PRs, issues, stars, new repos)
- 🤖 AI-powered summaries using OpenAI (optional)
- 🐦 Automatic posting to X/Twitter
- ⏰ Configurable daily scheduling
- 📝 Comprehensive logging
- 🧪 Test mode for verification

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

#### GitHub Token
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token with `public_repo` scope
3. Add to `GITHUB_TOKEN`

#### X/Twitter API Keys
1. Go to [Twitter Developer Portal](https://developer.twitter.com/)
2. Create an app and get your keys
3. Add all 4 keys to `.env`

#### OpenAI API Key (Optional)
1. Get key from [OpenAI Platform](https://platform.openai.com/)
2. Add to `OPENAI_API_KEY`
3. If not provided, bot will use fallback summaries

#### Configuration
- `GITHUB_USERNAME`: Target GitHub user (default: AnEntrypoint)
- `CRON_SCHEDULE`: Cron expression for scheduling (default: 9 AM daily)

## Usage

### Test Mode (No Tweet Posted)
```bash
npm run dev -- --test
```

### Run Once (Post Tweet Immediately)
```bash
npm start -- --run-once
```

### Start Scheduler (Run Daily)
```bash
npm start
```

## Cron Schedule Examples

- `0 9 * * *` - Every day at 9:00 AM
- `0 */6 * * *` - Every 6 hours
- `0 18 * * *` - Every day at 6:00 PM
- `0 12 * * 1` - Every Monday at noon

## Project Structure

```
xbot/
├── src/
│   ├── index.js          # Main entry point & scheduler
│   ├── bot.js            # Core bot logic
│   └── services/
│       ├── github.js     # GitHub API integration
│       ├── twitter.js    # X/Twitter API integration
│       ├── summarizer.js # AI summary generation
│       └── logger.js     # Winston logging
├── logs/                 # Log files (auto-created)
├── .env                  # Environment variables
└── package.json
```

## Logging

Logs are stored in the `logs/` directory:
- `combined.log` - All logs
- `error.log` - Error logs only

## Deployment

### Option 1: VPS/Cloud Server
1. Clone repository
2. Set up environment variables
3. Install dependencies
4. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start src/index.js --name github-x-bot
   pm2 save
   pm2 startup
   ```

### Option 2: Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["node", "src/index.js"]
```

### Option 3: Serverless (AWS Lambda/Vercel)
Modify to use the `runDailyBot()` function directly with serverless cron triggers.

## Troubleshooting

1. **No tweets posting**: Check X/Twitter API credentials
2. **No GitHub data**: Verify GitHub token and username
3. **AI summaries not working**: Check OpenAI API key
4. **Scheduling issues**: Verify cron expression format

## License

ISC