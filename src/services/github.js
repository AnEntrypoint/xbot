import { Octokit } from '@octokit/rest';
import dotenv from 'dotenv';

dotenv.config();

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export async function getUserActivity(username, since = null) {
  const activities = {
    commits: [],
    pullRequests: [],
    issues: [],
    stars: [],
    repos: [],
  };

  if (!since) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    since = yesterday.toISOString();
  }

  try {
    const { data: events } = await octokit.activity.listPublicEventsForUser({
      username,
      per_page: 100,
    });

    const sinceDate = new Date(since);
    const recentEvents = events.filter(event => new Date(event.created_at) >= sinceDate);

    for (const event of recentEvents) {
      switch (event.type) {
        case 'PushEvent':
          activities.commits.push({
            repo: event.repo.name,
            commits: event.payload.commits,
            timestamp: event.created_at,
          });
          break;

        case 'PullRequestEvent':
          activities.pullRequests.push({
            repo: event.repo.name,
            action: event.payload.action,
            title: event.payload.pull_request.title,
            url: event.payload.pull_request.html_url,
            timestamp: event.created_at,
          });
          break;

        case 'IssuesEvent':
          activities.issues.push({
            repo: event.repo.name,
            action: event.payload.action,
            title: event.payload.issue.title,
            url: event.payload.issue.html_url,
            timestamp: event.created_at,
          });
          break;

        case 'WatchEvent':
          if (event.payload.action === 'started') {
            activities.stars.push({
              repo: event.repo.name,
              timestamp: event.created_at,
            });
          }
          break;

        case 'CreateEvent':
          if (event.payload.ref_type === 'repository') {
            activities.repos.push({
              repo: event.repo.name,
              description: event.payload.description || 'No description',
              timestamp: event.created_at,
            });
          }
          break;
      }
    }

    const { data: repos } = await octokit.repos.listForUser({
      username,
      sort: 'updated',
      per_page: 10,
    });

    const recentRepos = repos.filter(repo => {
      const updatedAt = new Date(repo.updated_at);
      return updatedAt >= sinceDate;
    });

    activities.recentlyUpdatedRepos = recentRepos.map(repo => ({
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
    }));

  } catch (error) {
    console.error('Error fetching GitHub activity:', error);
    throw error;
  }

  return activities;
}

export function formatActivityStats(activities) {
  const stats = {
    totalCommits: activities.commits.reduce((acc, push) => acc + push.commits.length, 0),
    totalPRs: activities.pullRequests.length,
    totalIssues: activities.issues.length,
    totalStars: activities.stars.length,
    newRepos: activities.repos.length,
    updatedRepos: activities.recentlyUpdatedRepos?.length || 0,
  };

  return stats;
}