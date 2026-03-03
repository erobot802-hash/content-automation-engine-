#!/usr/bin/env node

import fs from 'fs-extra';
import path from 'path';

// Create demo data for dashboard testing
async function createDemoData() {
  console.log('🎭 Creating demo data for dashboard...');

  await fs.ensureDir('data');

  // Demo opportunities data
  const opportunitiesData = {
    opportunities: [
      {
        site: 'webmcpguide',
        title: 'MCP TypeScript SDK 2.1.0 Release Analysis',
        description: 'New TypeScript SDK with connection pooling and memory improvements',
        priority: 'high',
        type: 'github_release',
        keywords: ['mcp', 'typescript', 'sdk', 'release'],
        source: {
          type: 'github',
          repo: 'modelcontextprotocol/typescript-sdk',
          url: 'https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.1.0'
        },
        detected: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        contentType: 'technical_analysis'
      },
      {
        site: 'realreviews',
        title: 'New Micro-Business CRM Tool Launch on ProductHunt',
        description: 'SimpleCRM targeting 1-5 employee businesses launches today',
        priority: 'high',
        type: 'product_launch',
        keywords: ['crm', 'micro-business', 'small-team', 'productivity'],
        source: {
          type: 'product_hunt',
          url: 'https://www.producthunt.com/posts/simplecrm-micro'
        },
        detected: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        contentType: 'product_review'
      },
      {
        site: 'webmcpguide',
        title: 'Community Discussion: MCP Server Memory Leaks',
        description: 'Popular Reddit thread about MCP server performance issues',
        priority: 'medium',
        type: 'community_discussion',
        keywords: ['mcp', 'performance', 'memory-leaks', 'troubleshooting'],
        source: {
          type: 'reddit',
          subreddit: 'MachineLearning',
          url: 'https://reddit.com/r/MachineLearning/comments/example'
        },
        detected: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        contentType: 'troubleshooting_guide'
      },
      {
        site: 'tankremovers',
        title: 'Spring Home Buying Season Content Opportunity',
        description: 'Seasonal trend - home inspections and oil tank concerns peak in March-May',
        priority: 'high',
        type: 'seasonal',
        keywords: ['oil-tank', 'home-buying', 'inspection', 'spring-season'],
        source: {
          type: 'seasonal_trigger',
          season: 'spring_home_buying'
        },
        detected: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        contentType: 'homeowner_guide'
      },
      {
        site: 'realreviews',
        title: 'Reddit: Best Project Management for 3-person Team',
        description: 'Popular discussion about PM tools for micro-businesses',
        priority: 'medium',
        type: 'community_discussion',
        keywords: ['project-management', 'small-team', 'productivity', 'micro-business'],
        source: {
          type: 'reddit',
          subreddit: 'smallbusiness',
          url: 'https://reddit.com/r/smallbusiness/comments/pm-tools'
        },
        detected: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        contentType: 'comparison_guide'
      },
      {
        site: 'webmcpguide',
        title: 'MCP Python SDK Update v1.3.2',
        description: 'Bug fixes and performance improvements in Python SDK',
        priority: 'low',
        type: 'github_release',
        keywords: ['mcp', 'python', 'sdk', 'bugfix'],
        source: {
          type: 'github',
          repo: 'modelcontextprotocol/python-sdk'
        },
        detected: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
        contentType: 'update_summary'
      }
    ],
    lastUpdated: new Date().toISOString(),
    totalScanned: 247,
    sourcesMonitored: {
      github: 15,
      reddit: 8,
      rss: 12,
      product_hunt: 5,
      hackernews: 6,
      seasonal: 3
    }
  };

  // Demo generated content
  const generatedData = {
    content: [
      {
        opportunity: opportunitiesData.opportunities[0],
        content: {
          article: "// Generated NextJS component content here...",
          metadata: {
            title: "MCP TypeScript SDK 2.1.0: The Performance Breakthrough That Changes Everything",
            site: "webmcpguide",
            contentType: "technical_analysis",
            keywords: ["mcp", "typescript", "sdk", "performance"],
            generated: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
            validation: {
              passed: true,
              wordCount: 3247,
              score: 95,
              issues: []
            }
          }
        },
        generated: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
      },
      {
        opportunity: opportunitiesData.opportunities[1],
        content: {
          article: "// Generated NextJS component content here...",
          metadata: {
            title: "SimpleCRM vs Top Competitors: Which CRM Actually Works for 1-5 Person Teams?",
            site: "realreviews",
            contentType: "product_review",
            keywords: ["crm", "micro-business", "comparison"],
            generated: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
            validation: {
              passed: true,
              wordCount: 2891,
              score: 92,
              issues: []
            }
          }
        },
        generated: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
      },
      {
        opportunity: opportunitiesData.opportunities[3],
        content: {
          article: "// Generated NextJS component content here...",
          metadata: {
            title: "Home Buyer's Guide: Oil Tank Inspection Checklist for Spring 2026",
            site: "tankremovers",
            contentType: "homeowner_guide",
            keywords: ["oil-tank", "home-inspection", "buyers-guide"],
            generated: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
            validation: {
              passed: true,
              wordCount: 2156,
              score: 88,
              issues: []
            }
          }
        },
        generated: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString()
      }
    ],
    count: 3,
    generated: new Date().toISOString(),
    totalWordCount: 8294,
    avgQualityScore: 91.7
  };

  // Write demo data files
  await fs.writeJSON('data/content-opportunities.json', opportunitiesData, { spaces: 2 });
  await fs.writeJSON('data/generated-content.json', generatedData, { spaces: 2 });

  console.log('✅ Demo data created!');
  console.log(`📊 Created ${opportunitiesData.opportunities.length} opportunities`);
  console.log(`✍️ Created ${generatedData.content.length} generated articles`);
  console.log('🎯 Dashboard now has realistic data to display');
  console.log('');
  console.log('Visit: http://localhost:3000/dashboard');
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createDemoData().catch(console.error);
}

export { createDemoData };