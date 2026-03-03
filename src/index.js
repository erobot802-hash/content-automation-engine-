#!/usr/bin/env node

import dotenv from 'dotenv';
import cron from 'node-cron';
import winston from 'winston';
import { ContentOpportunityMonitor } from './monitor.js';
import { ContentGenerator } from './generate.js';

dotenv.config();

// Logger setup
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({ filename: 'logs/content-engine.log' })
  ]
});

class MultiSiteContentEngine {
  constructor() {
    this.monitor = new ContentOpportunityMonitor();
    this.generator = new ContentGenerator();
    this.isRunning = false;
  }

  async start() {
    logger.info('🚀 Starting Multi-Site Content Automation Engine...');
    logger.info('📊 Dashboard: http://localhost:3000/dashboard');
    
    // Ensure log directory exists
    await this.ensureDirectories();
    
    // Run initial cycle
    await this.runContentCycle();
    
    // Schedule periodic monitoring (every 6 hours)
    cron.schedule('0 */6 * * *', async () => {
      logger.info('⏰ Scheduled monitoring cycle starting...');
      await this.runMonitoringCycle();
    });
    
    // Schedule content generation (every 12 hours)
    cron.schedule('0 */12 * * *', async () => {
      logger.info('⏰ Scheduled content generation starting...');
      await this.runGenerationCycle();
    });
    
    // Schedule full cycle (daily at 6 AM)
    cron.schedule('0 6 * * *', async () => {
      logger.info('⏰ Daily full cycle starting...');
      await this.runContentCycle();
      await this.sendDailyReport();
    });
    
    // Keep the process running
    logger.info('✅ Content Engine is running! Press Ctrl+C to stop.');
    logger.info('📊 Monitoring schedules:');
    logger.info('   - Monitoring: Every 6 hours');
    logger.info('   - Generation: Every 12 hours');
    logger.info('   - Full cycle: Daily at 6 AM');
    
    // Start dashboard server
    this.startDashboard();
    
    process.on('SIGINT', () => {
      logger.info('👋 Shutting down Content Engine...');
      process.exit(0);
    });
  }

  async runContentCycle() {
    if (this.isRunning) {
      logger.warn('⚠️ Content cycle already running, skipping...');
      return;
    }
    
    this.isRunning = true;
    
    try {
      logger.info('🔄 Starting complete content cycle...');
      
      // Step 1: Monitor for opportunities
      await this.runMonitoringCycle();
      
      // Step 2: Generate content
      await this.runGenerationCycle();
      
      // Step 3: Publish content (TODO)
      // await this.runPublishingCycle();
      
      logger.info('✅ Complete content cycle finished');
      
    } catch (error) {
      logger.error('❌ Content cycle failed:', error);
    } finally {
      this.isRunning = false;
    }
  }

  async runMonitoringCycle() {
    try {
      logger.info('📡 Starting monitoring cycle...');
      await this.monitor.start();
      logger.info('✅ Monitoring cycle completed');
    } catch (error) {
      logger.error('❌ Monitoring cycle failed:', error);
    }
  }

  async runGenerationCycle() {
    try {
      logger.info('✍️ Starting content generation cycle...');
      await this.generator.start();
      logger.info('✅ Content generation completed');
    } catch (error) {
      logger.error('❌ Content generation failed:', error);
    }
  }

  async sendDailyReport() {
    try {
      const report = await this.generateDailyReport();
      
      // Send to Slack if webhook configured
      if (process.env.SLACK_WEBHOOK_URL) {
        await this.sendSlackReport(report);
      }
      
      // Send email report if configured
      if (process.env.GMAIL_API_KEY) {
        await this.sendEmailReport(report);
      }
      
      logger.info('📊 Daily report sent');
      
    } catch (error) {
      logger.error('❌ Failed to send daily report:', error);
    }
  }

  async generateDailyReport() {
    const fs = await import('fs-extra');
    
    try {
      // Load opportunities and generated content
      const opportunities = await fs.readJSON('data/content-opportunities.json').catch(() => ({ opportunities: [] }));
      const generated = await fs.readJSON('data/generated-content.json').catch(() => ({ content: [] }));
      
      const report = {
        date: new Date().toISOString().split('T')[0],
        summary: {
          opportunitiesFound: opportunities.opportunities?.length || 0,
          contentGenerated: generated.content?.length || 0,
          sitesMonitored: Object.keys(process.env.SITES || {}).length || 3
        },
        topOpportunities: opportunities.opportunities?.slice(0, 5).map(opp => ({
          site: opp.site,
          title: opp.title,
          priority: opp.priority,
          type: opp.type
        })) || [],
        generatedContent: generated.content?.map(item => ({
          site: item.opportunity.site,
          title: item.opportunity.title,
          wordCount: item.content.metadata?.validation?.wordCount || 'N/A',
          score: item.content.metadata?.validation?.score || 'N/A'
        })) || []
      };
      
      return report;
      
    } catch (error) {
      logger.error('Error generating daily report:', error);
      return {
        date: new Date().toISOString().split('T')[0],
        summary: { error: 'Failed to generate report' }
      };
    }
  }

  async sendSlackReport(report) {
    try {
      const axios = await import('axios');
      
      const message = {
        text: '📊 Daily Content Engine Report',
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '🤖 Multi-Site Content Engine Report'
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Date:* ${report.date}`
              },
              {
                type: 'mrkdwn', 
                text: `*Sites Monitored:* ${report.summary.sitesMonitored}`
              },
              {
                type: 'mrkdwn',
                text: `*Opportunities Found:* ${report.summary.opportunitiesFound}`
              },
              {
                type: 'mrkdwn',
                text: `*Articles Generated:* ${report.summary.contentGenerated}`
              }
            ]
          }
        ]
      };
      
      if (report.topOpportunities.length > 0) {
        message.blocks.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: '*🎯 Top Opportunities:*\\n' + 
                  report.topOpportunities.map(opp => 
                    `• [${opp.site.toUpperCase()}] ${opp.title} (${opp.priority})`
                  ).join('\\n')
          }
        });
      }
      
      if (report.generatedContent.length > 0) {
        message.blocks.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: '*✍️ Generated Content:*\\n' + 
                  report.generatedContent.map(content => 
                    `• [${content.site.toUpperCase()}] ${content.title} (${content.wordCount} words, score: ${content.score})`
                  ).join('\\n')
          }
        });
      }
      
      await axios.default.post(process.env.SLACK_WEBHOOK_URL, message);
      
    } catch (error) {
      logger.error('Failed to send Slack report:', error);
    }
  }

  async sendEmailReport(report) {
    // TODO: Implement email reporting
    logger.info('Email reporting not yet implemented');
  }

  startDashboard() {
    try {
      const express = require('express');
      const app = express();
      
      app.get('/dashboard', async (req, res) => {
        const fs = await import('fs-extra');
        
        try {
          const opportunities = await fs.readJSON('data/content-opportunities.json').catch(() => ({ opportunities: [] }));
          const generated = await fs.readJSON('data/generated-content.json').catch(() => ({ content: [] }));
          
          const html = `
            <html>
              <head>
                <title>Multi-Site Content Engine Dashboard</title>
                <style>
                  body { font-family: Arial, sans-serif; margin: 20px; }
                  .card { border: 1px solid #ddd; padding: 20px; margin: 10px 0; border-radius: 8px; }
                  .stat { display: inline-block; margin: 10px 20px; }
                  .opportunity, .content { margin: 10px 0; padding: 10px; background: #f5f5f5; border-radius: 4px; }
                  .priority-high { border-left: 4px solid #ff4444; }
                  .priority-medium { border-left: 4px solid #ffaa44; }
                  .priority-low { border-left: 4px solid #44ff44; }
                </style>
              </head>
              <body>
                <h1>🤖 Multi-Site Content Engine Dashboard</h1>
                
                <div class="card">
                  <h2>📊 Statistics</h2>
                  <div class="stat"><strong>Opportunities Found:</strong> ${opportunities.opportunities?.length || 0}</div>
                  <div class="stat"><strong>Content Generated:</strong> ${generated.content?.length || 0}</div>
                  <div class="stat"><strong>Last Updated:</strong> ${new Date().toLocaleString()}</div>
                </div>
                
                <div class="card">
                  <h2>🎯 Recent Opportunities</h2>
                  ${opportunities.opportunities?.slice(0, 10).map(opp => `
                    <div class="opportunity priority-${opp.priority}">
                      <strong>[${opp.site.toUpperCase()}]</strong> ${opp.title}<br>
                      <small>${opp.description} (${opp.priority} priority)</small>
                    </div>
                  `).join('') || '<p>No opportunities found</p>'}
                </div>
                
                <div class="card">
                  <h2>✍️ Generated Content</h2>
                  ${generated.content?.slice(0, 10).map(item => `
                    <div class="content">
                      <strong>[${item.opportunity.site.toUpperCase()}]</strong> ${item.opportunity.title}<br>
                      <small>Generated: ${new Date(item.generated).toLocaleString()}</small>
                    </div>
                  `).join('') || '<p>No content generated</p>'}
                </div>
              </body>
            </html>
          `;
          
          res.send(html);
          
        } catch (error) {
          res.status(500).send('Dashboard error: ' + error.message);
        }
      });
      
      app.listen(3000, () => {
        logger.info('📊 Dashboard available at http://localhost:3000/dashboard');
      });
      
    } catch (error) {
      logger.warn('Dashboard not available:', error.message);
    }
  }

  async ensureDirectories() {
    const fs = await import('fs-extra');
    await fs.ensureDir('logs');
    await fs.ensureDir('data');
    await fs.ensureDir('output');
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const engine = new MultiSiteContentEngine();
  engine.start().catch(error => {
    logger.error('Failed to start Content Engine:', error);
    process.exit(1);
  });
}

export { MultiSiteContentEngine };