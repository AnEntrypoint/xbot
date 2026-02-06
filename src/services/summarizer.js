import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateSummary(activities, username) {
  const stats = {
    totalCommits: activities.commits.reduce((acc, push) => acc + push.commits.length, 0),
    totalPRs: activities.pullRequests.length,
    totalIssues: activities.issues.length,
    totalStars: activities.stars.length,
    newRepos: activities.repos.length,
  };

  const topRepos = {};
  activities.commits.forEach(push => {
    topRepos[push.repo] = (topRepos[push.repo] || 0) + push.commits.length;
  });

  const sortedRepos = Object.entries(topRepos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const prompt = `Create a concise, engaging tweet (max 260 chars) summarizing @${username}'s GitHub activity today:
- ${stats.totalCommits} commits
- ${stats.totalPRs} PRs
- ${stats.totalIssues} issues
${sortedRepos.length > 0 ? `- Most active: ${sortedRepos.map(r => r[0].split('/')[1]).join(', ')}` : ''}

Make it informative and engaging. Use relevant emojis. Focus on the highlights.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a social media expert creating engaging tweets about developer activity.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 100,
      temperature: 0.7,
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error generating summary:', error);
    return generateFallbackSummary(activities, username);
  }
}

export function generateFallbackSummary(activities, username) {
  const stats = {
    totalCommits: activities.commits.reduce((acc, push) => acc + push.commits.length, 0),
    totalPRs: activities.pullRequests.length,
    totalIssues: activities.issues.length,
    totalStars: activities.stars.length,
    newRepos: activities.repos.length,
  };

  const topRepos = {};
  activities.commits.forEach(push => {
    topRepos[push.repo] = (topRepos[push.repo] || 0) + push.commits.length;
  });

  const sortedRepos = Object.entries(topRepos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(r => r[0].split('/')[1]);

  let summary = `🚀 @${username}'s GitHub activity today:\n`;

  if (stats.totalCommits > 0) {
    summary += `✨ ${stats.totalCommits} commits`;
  }

  if (stats.totalPRs > 0) {
    summary += `${stats.totalCommits > 0 ? ', ' : ''}🔀 ${stats.totalPRs} PRs`;
  }

  if (stats.totalIssues > 0) {
    summary += `${stats.totalCommits > 0 || stats.totalPRs > 0 ? ', ' : ''}📝 ${stats.totalIssues} issues`;
  }

  if (sortedRepos.length > 0) {
    summary += `\n📂 Active in: ${sortedRepos.join(', ')}`;
  }

  if (stats.totalCommits === 0 && stats.totalPRs === 0 && stats.totalIssues === 0) {
    summary = `🌙 @${username} took a well-deserved break today. Rest is important for productivity! 💪`;
  }

  return summary.slice(0, 280);
}