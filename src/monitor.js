#!/usr/bin/env node

import dotenv from 'dotenv';
import axios from 'axios';
import Parser from 'rss-parser';
import winston from 'winston';
import { SITES, CONTENT_CONFIG } from './config/sites.js';

dotenv.config();

// Logger setup
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/content-monitor.log' })
  ]
});

class ContentOpportunityMonitor {
  constructor() {
    this.rssParser = new Parser();
    this.opportunities = [];
  }

  async start() {
    logger.info('🚀 Starting Multi-Site Content Monitoring...');
    
    // Monitor all sites simultaneously
    const monitorPromises = Object.entries(SITES).map(([siteId, config]) => 
      this.monitorSite(siteId, config)
    );
    
    await Promise.allSettled(monitorPromises);
    
    // Process and prioritize opportunities
    await this.processOpportunities();
    
    logger.info(`✅ Monitoring complete. Found ${this.opportunities.length} content opportunities`);
  }

  async monitorSite(siteId, siteConfig) {
    logger.info(`📡 Monitoring ${siteConfig.name}...`);
    
    const siteOpportunities = [];
    
    // Process each monitoring source
    for (const monitor of siteConfig.monitors) {
      try {
        const opportunities = await this.processMonitorSource(monitor, siteId, siteConfig);
        siteOpportunities.push(...opportunities);
      } catch (error) {
        logger.error(`Error monitoring ${monitor.type} for ${siteId}:`, error.message);
      }
    }
    
    this.opportunities.push(...siteOpportunities);
    logger.info(`📊 ${siteConfig.name}: Found ${siteOpportunities.length} opportunities`);
  }

  async processMonitorSource(monitor, siteId, siteConfig) {
    switch (monitor.type) {
      case 'github':
        return await this.monitorGitHub(monitor, siteId, siteConfig);
      case 'reddit':
        return await this.monitorReddit(monitor, siteId, siteConfig);
      case 'rss':
        return await this.monitorRSS(monitor, siteId, siteConfig);
      case 'producthunt':
        return await this.monitorProductHunt(monitor, siteId, siteConfig);
      case 'google_trends':
        return await this.monitorGoogleTrends(monitor, siteId, siteConfig);
      case 'hackernews':
        return await this.monitorHackerNews(monitor, siteId, siteConfig);
      case 'seasonal':
        return await this.checkSeasonalTriggers(monitor, siteId, siteConfig);
      default:
        logger.warn(`Unknown monitor type: ${monitor.type}`);
        return [];
    }
  }

  async monitorGitHub(monitor, siteId, siteConfig) {
    const opportunities = [];
    
    for (const repo of monitor.repos) {
      try {
        // Check for new releases
        const releasesResponse = await axios.get(
          `https://api.github.com/repos/${repo}/releases`,
          {
            headers: {
              'Authorization': `token ${process.env.GITHUB_TOKEN}`,
              'User-Agent': 'Content-Monitor-Bot'
            }
          }
        );
        
        const recentReleases = releasesResponse.data
          .filter(release => this.isRecent(release.published_at, 7)) // Last 7 days
          .slice(0, 3);
        
        for (const release of recentReleases) {
          opportunities.push({
            type: 'github_release',
            site: siteId,
            title: `${repo.split('/')[1]} ${release.tag_name} Release Guide`,
            description: `New features and implementation guide for ${release.name}`,
            source: {
              repo,
              release: release.tag_name,
              url: release.html_url,
              body: release.body
            },
            priority: this.calculatePriority('high', siteConfig),
            contentType: 'technical_tutorials',
            keywords: this.extractKeywords(release.body, siteConfig.primaryKeywords),
            timestamp: new Date(release.published_at)
          });
        }
        
        // Check for trending issues/discussions
        const issuesResponse = await axios.get(
          `https://api.github.com/repos/${repo}/issues?state=open&sort=reactions-+1&per_page=5`,
          {
            headers: {
              'Authorization': `token ${process.env.GITHUB_TOKEN}`,
              'User-Agent': 'Content-Monitor-Bot'
            }
          }
        );
        
        for (const issue of issuesResponse.data) {
          if (issue.reactions['+1'] > 5 && this.isRecent(issue.created_at, 14)) {
            opportunities.push({
              type: 'github_issue',
              site: siteId,
              title: `Solving: ${issue.title}`,
              description: `Community solution for popular GitHub issue`,
              source: {
                repo,
                issue_number: issue.number,
                url: issue.html_url,
                body: issue.body
              },
              priority: this.calculatePriority('medium', siteConfig),
              contentType: 'implementation_guides',
              keywords: this.extractKeywords(issue.title + ' ' + issue.body, siteConfig.primaryKeywords),
              timestamp: new Date(issue.created_at)
            });
          }
        }
        
      } catch (error) {
        logger.error(`Error monitoring GitHub repo ${repo}:`, error.message);
      }
    }
    
    return opportunities;
  }

  async monitorReddit(monitor, siteId, siteConfig) {
    const opportunities = [];
    
    // Note: Reddit API requires OAuth setup
    // For now, we'll use RSS feeds as a workaround
    for (const subreddit of monitor.subreddits) {
      try {
        const feed = await this.rssParser.parseURL(`https://reddit.com/r/${subreddit}/hot.rss`);
        
        const recentPosts = feed.items
          .filter(item => this.isRecent(item.pubDate, 3)) // Last 3 days
          .filter(item => this.matchesKeywords(item.title + ' ' + item.content, siteConfig.primaryKeywords))
          .slice(0, 5);
        
        for (const post of recentPosts) {
          opportunities.push({
            type: 'reddit_post',
            site: siteId,
            title: `Addressing: ${post.title}`,
            description: `Response to trending community discussion`,
            source: {
              subreddit,
              url: post.link,
              title: post.title,
              content: post.content
            },
            priority: this.calculatePriority('medium', siteConfig),
            contentType: siteConfig.contentTypes[0], // Default to first content type
            keywords: this.extractKeywords(post.title + ' ' + post.content, siteConfig.primaryKeywords),
            timestamp: new Date(post.pubDate)
          });
        }
        
      } catch (error) {
        logger.error(`Error monitoring Reddit r/${subreddit}:`, error.message);
      }
    }
    
    return opportunities;
  }

  async monitorRSS(monitor, siteId, siteConfig) {
    const opportunities = [];
    
    for (const feedUrl of monitor.feeds) {
      try {
        const feed = await this.rssParser.parseURL(feedUrl);
        
        const recentItems = feed.items
          .filter(item => this.isRecent(item.pubDate, 5)) // Last 5 days
          .filter(item => this.matchesKeywords(item.title + ' ' + item.contentSnippet, siteConfig.primaryKeywords))
          .slice(0, 3);
        
        for (const item of recentItems) {
          opportunities.push({
            type: 'rss_article',
            site: siteId,
            title: `Analysis: ${item.title}`,
            description: `Expert analysis of recent industry development`,
            source: {
              feed: feedUrl,
              url: item.link,
              title: item.title,
              content: item.contentSnippet
            },
            priority: this.calculatePriority('medium', siteConfig),
            contentType: 'framework_comparisons',
            keywords: this.extractKeywords(item.title + ' ' + item.contentSnippet, siteConfig.primaryKeywords),
            timestamp: new Date(item.pubDate)
          });
        }
        
      } catch (error) {
        logger.error(`Error monitoring RSS feed ${feedUrl}:`, error.message);
      }
    }
    
    return opportunities;
  }

  async monitorProductHunt(monitor, siteId, siteConfig) {
    // ProductHunt API implementation would go here
    // For now, return empty array
    return [];
  }

  async monitorGoogleTrends(monitor, siteId, siteConfig) {
    // Google Trends API implementation would go here
    // For now, return empty array
    return [];
  }

  async monitorHackerNews(monitor, siteId, siteConfig) {
    const opportunities = [];
    
    try {
      // Get top stories
      const topStoriesResponse = await axios.get('https://hacker-news.firebaseio.com/v0/topstories.json');
      const topStoryIds = topStoriesResponse.data.slice(0, 50); // Top 50 stories
      
      // Check each story
      for (const storyId of topStoryIds) {
        const storyResponse = await axios.get(`https://hacker-news.firebaseio.com/v0/item/${storyId}.json`);
        const story = storyResponse.data;
        
        if (story && this.isRecent(story.time * 1000, 2) && // Last 2 days (convert Unix timestamp)
            this.matchesKeywords(story.title + ' ' + (story.text || ''), monitor.keywords)) {
          
          opportunities.push({
            type: 'hackernews_story',
            site: siteId,
            title: `HN Discussion: ${story.title}`,
            description: `Technical analysis of trending Hacker News discussion`,
            source: {
              hn_id: storyId,
              url: story.url || `https://news.ycombinator.com/item?id=${storyId}`,
              title: story.title,
              score: story.score
            },
            priority: this.calculatePriority('high', siteConfig),
            contentType: 'technical_tutorials',
            keywords: this.extractKeywords(story.title, siteConfig.primaryKeywords),
            timestamp: new Date(story.time * 1000)
          });
        }
      }
      
    } catch (error) {
      logger.error('Error monitoring Hacker News:', error.message);
    }
    
    return opportunities;
  }

  async checkSeasonalTriggers(monitor, siteId, siteConfig) {
    const opportunities = [];
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12
    
    const seasonalContent = {
      home_buying_season: [3, 4, 5, 6, 7, 8, 9], // March - September
      inspection_season: [4, 5, 6, 7, 8], // April - August  
      heating_season: [10, 11, 12, 1, 2] // October - February
    };
    
    for (const trigger of monitor.triggers) {
      if (seasonalContent[trigger] && seasonalContent[trigger].includes(month)) {
        opportunities.push({
          type: 'seasonal_trigger',
          site: siteId,
          title: `Seasonal: ${trigger.replace('_', ' ')} content`,
          description: `Time-sensitive content for current season`,
          source: {
            trigger,
            month,
            season: this.getCurrentSeason(month)
          },
          priority: this.calculatePriority('high', siteConfig),
          contentType: siteConfig.contentTypes[0],
          keywords: siteConfig.primaryKeywords,
          timestamp: now
        });
      }
    }
    
    return opportunities;
  }

  async processOpportunities() {
    // Sort by priority and recency
    this.opportunities.sort((a, b) => {
      if (a.priority !== b.priority) {
        const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
    
    // Remove duplicates
    this.opportunities = this.removeDuplicates(this.opportunities);
    
    // Log top opportunities
    logger.info('🎯 Top Content Opportunities:');
    this.opportunities.slice(0, 10).forEach((opp, i) => {
      logger.info(`${i + 1}. [${opp.site.toUpperCase()}] ${opp.title} (${opp.priority} priority)`);
    });
    
    // Save opportunities to file for content generator
    await this.saveOpportunities();
  }

  async saveOpportunities() {
    const fs = await import('fs-extra');
    await fs.ensureDir('data');
    await fs.writeJSON('data/content-opportunities.json', {
      generated: new Date().toISOString(),
      count: this.opportunities.length,
      opportunities: this.opportunities
    }, { spaces: 2 });
    
    logger.info(`💾 Saved ${this.opportunities.length} opportunities to data/content-opportunities.json`);
  }

  // Utility methods
  isRecent(dateString, daysBack) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= daysBack;
  }

  matchesKeywords(text, keywords) {
    if (!text || !keywords) return false;
    const textLower = text.toLowerCase();
    return keywords.some(keyword => 
      textLower.includes(keyword.toLowerCase())
    );
  }

  extractKeywords(text, primaryKeywords) {
    if (!text) return [];
    const textLower = text.toLowerCase();
    return primaryKeywords.filter(keyword =>
      textLower.includes(keyword.toLowerCase())
    );
  }

  calculatePriority(basePriority, siteConfig) {
    // Could add more sophisticated priority calculation here
    return basePriority;
  }

  getCurrentSeason(month) {
    if ([12, 1, 2].includes(month)) return 'winter';
    if ([3, 4, 5].includes(month)) return 'spring';
    if ([6, 7, 8].includes(month)) return 'summer';
    return 'fall';
  }

  removeDuplicates(opportunities) {
    const seen = new Set();
    return opportunities.filter(opp => {
      const key = `${opp.site}-${opp.title.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}

// Run monitoring if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const monitor = new ContentOpportunityMonitor();
  monitor.start().catch(error => {
    logger.error('Monitor failed:', error);
    process.exit(1);
  });
}

export { ContentOpportunityMonitor };