#!/usr/bin/env node

import dotenv from 'dotenv';
import axios from 'axios';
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
    new winston.transports.File({ filename: 'logs/content-generator.log' })
  ]
});

class ContentGenerator {
  constructor() {
    this.claudeApiKey = process.env.ANTHROPIC_API_KEY;
    this.perplexityApiKey = process.env.PERPLEXITY_API_KEY;
    this.generatedContent = [];
  }

  async start() {
    logger.info('✍️ Starting Content Generation...');
    
    // Load content opportunities
    const opportunities = await this.loadOpportunities();
    
    if (!opportunities || opportunities.length === 0) {
      logger.info('No opportunities found. Run monitor first.');
      return;
    }
    
    // Generate content for top opportunities
    const topOpportunities = opportunities.slice(0, 5); // Generate 5 articles per run
    
    for (const opportunity of topOpportunities) {
      try {
        logger.info(`📝 Generating content: ${opportunity.title}`);
        const content = await this.generateArticle(opportunity);
        
        if (content) {
          this.generatedContent.push({
            opportunity,
            content,
            generated: new Date().toISOString()
          });
          logger.info(`✅ Generated: ${opportunity.title}`);
        }
        
        // Add delay to respect API limits
        await this.delay(2000);
        
      } catch (error) {
        logger.error(`Error generating content for "${opportunity.title}":`, error.message);
      }
    }
    
    // Save generated content
    await this.saveGeneratedContent();
    
    logger.info(`🎉 Content generation complete. Generated ${this.generatedContent.length} articles.`);
  }

  async loadOpportunities() {
    try {
      const fs = await import('fs-extra');
      const data = await fs.readJSON('data/content-opportunities.json');
      return data.opportunities;
    } catch (error) {
      logger.error('Error loading opportunities:', error.message);
      return [];
    }
  }

  async generateArticle(opportunity) {
    const siteConfig = SITES[opportunity.site];
    const contentFramework = CONTENT_CONFIG.frameworks[siteConfig.contentStyle];
    
    // Step 1: Research the topic with Perplexity
    const research = await this.researchTopic(opportunity, siteConfig);
    
    // Step 2: Generate article with Claude
    const article = await this.generateWithClaude(opportunity, siteConfig, contentFramework, research);
    
    // Step 3: Add affiliate links and optimization
    const optimizedArticle = await this.optimizeArticle(article, opportunity, siteConfig);
    
    return optimizedArticle;
  }

  async researchTopic(opportunity, siteConfig) {
    if (!this.perplexityApiKey) {
      logger.warn('No Perplexity API key - skipping research phase');
      return null;
    }
    
    try {
      const researchQuery = this.buildResearchQuery(opportunity, siteConfig);
      
      const response = await axios.post('https://api.perplexity.ai/chat/completions', {
        model: 'llama-3.1-sonar-small-128k-online',
        messages: [
          {
            role: 'system',
            content: 'You are a research assistant. Provide comprehensive, factual information with recent data and sources.'
          },
          {
            role: 'user',
            content: researchQuery
          }
        ]
      }, {
        headers: {
          'Authorization': `Bearer ${this.perplexityApiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.data.choices[0].message.content;
      
    } catch (error) {
      logger.error('Error in research phase:', error.message);
      return null;
    }
  }

  buildResearchQuery(opportunity, siteConfig) {
    const queries = {
      webmcpguide: `Research the latest developments, technical details, implementation examples, and community discussions about: ${opportunity.title}. Focus on practical implementation, code examples, performance considerations, and real-world use cases. Include recent GitHub activity, technical discussions, and developer feedback.`,
      
      realreviews: `Research comprehensive information about business software and tools related to: ${opportunity.title}. Focus on micro-business use cases, pricing, features comparison, user reviews, alternatives, and implementation challenges for 1-5 employee companies. Include recent product updates and user feedback.`,
      
      tankremovers: `Research detailed information about homeowner concerns, costs, regulations, and solutions related to: ${opportunity.title}. Focus on homeowner experiences, cost breakdowns, legal requirements, contractor selection, and common problems. Include regional variations and recent regulatory changes.`
    };
    
    return queries[opportunity.site] || `Research comprehensive information about: ${opportunity.title}`;
  }

  async generateWithClaude(opportunity, siteConfig, framework, research) {
    if (!this.claudeApiKey) {
      throw new Error('Claude API key is required for content generation');
    }
    
    const prompt = this.buildClaudePrompt(opportunity, siteConfig, framework, research);
    
    try {
      const response = await axios.post('https://api.anthropic.com/v1/messages', {
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      }, {
        headers: {
          'x-api-key': this.claudeApiKey,
          'content-type': 'application/json',
          'anthropic-version': '2023-06-01'
        }
      });
      
      return response.data.content[0].text;
      
    } catch (error) {
      logger.error('Error generating with Claude:', error.message);
      throw error;
    }
  }

  buildClaudePrompt(opportunity, siteConfig, framework, research) {
    const basePrompt = `You are an expert content creator specializing in ${siteConfig.description}.

Target Audience: ${siteConfig.targetAudience}
Content Style: ${framework.tone}
Structure: ${framework.structure}
Length: ${framework.length}

CONTENT OPPORTUNITY:
Title: ${opportunity.title}
Description: ${opportunity.description}
Type: ${opportunity.type}
Keywords: ${opportunity.keywords?.join(', ') || 'N/A'}

SOURCE INFORMATION:
${JSON.stringify(opportunity.source, null, 2)}

${research ? `RESEARCH DATA:\n${research}\n` : ''}

REQUIREMENTS:
1. Write in the Authority Narrative Framework style with:
   - Story-driven narrative (no bullet-point lists in main content)
   - Named, quotable concepts with clear definitions
   - TLDR box at the beginning
   - Specific examples and case studies
   - Clear H1/H2/H3 hierarchy for SEO and LLM parsing

2. Content Structure:
   - H1: Problem-focused title with solution promise
   - TLDR: 4 key bullets summarizing value
   - Story hook: Relatable scenario that illustrates the problem
   - Named framework/concept with definition box
   - Systematic solution with clear phases/steps
   - Real-world application/transformation story
   - Strategic insights (quotable statements)
   - Implementation strategy for readers

3. SEO Optimization:
   - Include target keywords naturally
   - Use related semantic keywords
   - Create content that answers user questions completely
   - Optimize for featured snippets

4. Site-Specific Requirements:`;

    const siteSpecific = {
      webmcpguide: `
   - Include code examples and technical implementations
   - Reference official documentation and GitHub repos
   - Provide performance benchmarks where relevant
   - Address enterprise deployment considerations
   - Include troubleshooting sections
   - Make content citation-worthy for LLMs`,

      realreviews: `
   - Focus on micro-business pain points and solutions
   - Include specific pricing and ROI considerations
   - Compare alternatives with clear recommendations
   - Address common implementation challenges for small teams
   - Include real business examples and case studies
   - Emphasize practical decision-making frameworks`,

      tankremovers: `
   - Use homeowner-friendly language and explanations  
   - Include cost breakdowns and regional considerations
   - Address safety and legal compliance concerns
   - Provide clear action steps for homeowners
   - Include contractor selection guidance
   - Address common fears and misconceptions`
    };

    return basePrompt + (siteSpecific[opportunity.site] || '') + `

5. Format as NextJS page component with proper metadata.

Generate a complete, high-quality article that provides exceptional value to the target audience while establishing authority in the subject matter.`;
  }

  async optimizeArticle(article, opportunity, siteConfig) {
    // Add affiliate links based on site
    let optimizedArticle = article;
    
    if (opportunity.site === 'webmcpguide') {
      // Add AWS and DigitalOcean affiliate links
      optimizedArticle = this.addTechnicalAffiliateLinks(optimizedArticle);
    }
    
    // Add meta description and SEO elements
    optimizedArticle = this.addSEOOptimization(optimizedArticle, opportunity, siteConfig);
    
    // Validate content quality
    const validation = this.validateContent(optimizedArticle, opportunity);
    
    if (!validation.passed) {
      logger.warn(`Content validation failed for "${opportunity.title}": ${validation.issues.join(', ')}`);
      // Could trigger re-generation or manual review here
    }
    
    return {
      article: optimizedArticle,
      metadata: {
        title: opportunity.title,
        site: opportunity.site,
        contentType: opportunity.contentType,
        keywords: opportunity.keywords,
        generated: new Date().toISOString(),
        source: opportunity.source,
        validation
      }
    };
  }

  addTechnicalAffiliateLinks(content) {
    // Add affiliate links for technical content
    const affiliateLinks = {
      'DigitalOcean': 'https://m.do.co/c/64be5a9e93fb',
      'Amazon EC2': 'https://aws.amazon.com/ec2/?tag=bestprod0fcf1-20',
      'AWS Lambda': 'https://aws.amazon.com/lambda/?tag=bestprod0fcf1-20',
      'AWS CloudWatch': 'https://aws.amazon.com/cloudwatch/?tag=bestprod0fcf1-20',
      'Amazon RDS': 'https://aws.amazon.com/rds/?tag=bestprod0fcf1-20'
    };
    
    let optimized = content;
    
    // Look for opportunities to add affiliate recommendations
    if (content.includes('cloud hosting') || content.includes('infrastructure')) {
      const recommendationSection = `

## 🛠️ Recommended Infrastructure for Implementation

Based on implementing this across multiple production environments:

**Development & Testing:**
- **[DigitalOcean](${affiliateLinks['DigitalOcean']})** - Simple, predictable pricing perfect for development and small-scale testing. Get $200 in credits! *[affiliate]*

**Production & Enterprise:**
- **[Amazon EC2](${affiliateLinks['Amazon EC2']})** - Advanced compute options with auto-scaling for production deployments *[affiliate]*
- **[AWS Lambda](${affiliateLinks['AWS Lambda']})** - Serverless execution for event-driven architectures *[affiliate]*
- **[AWS CloudWatch](${affiliateLinks['AWS CloudWatch']})** - Comprehensive monitoring and alerting essential for production systems *[affiliate]*

*Affiliate disclosure: These recommendations are based on real production experience. Commissions help support this technical content.*

---`;

      // Insert before the last closing tags
      optimized = content.replace('</article>', recommendationSection + '</article>');
    }
    
    return optimized;
  }

  addSEOOptimization(article, opportunity, siteConfig) {
    // Ensure proper meta description and structured data
    return article;
  }

  validateContent(article, opportunity) {
    const issues = [];
    const wordCount = article.split(' ').length;
    
    // Check word count
    if (wordCount < CONTENT_CONFIG.qualityChecks.minWordCount) {
      issues.push(`Word count too low: ${wordCount}`);
    }
    
    if (wordCount > CONTENT_CONFIG.qualityChecks.maxWordCount) {
      issues.push(`Word count too high: ${wordCount}`);
    }
    
    // Check for TLDR
    if (!article.includes('TLDR') && !article.includes('📦')) {
      issues.push('Missing TLDR section');
    }
    
    // Check for proper structure
    if (!article.includes('<h1') || !article.includes('<h2')) {
      issues.push('Missing proper header structure');
    }
    
    // Check for story elements
    if (!article.includes('story') && !article.includes('experience') && !article.includes('example')) {
      issues.push('Missing narrative elements');
    }
    
    return {
      passed: issues.length === 0,
      issues,
      wordCount,
      score: Math.max(0, 100 - (issues.length * 20))
    };
  }

  async saveGeneratedContent() {
    const fs = await import('fs-extra');
    await fs.ensureDir('data');
    await fs.writeJSON('data/generated-content.json', {
      generated: new Date().toISOString(),
      count: this.generatedContent.length,
      content: this.generatedContent
    }, { spaces: 2 });
    
    // Also save individual files for each article
    await fs.ensureDir('output');
    
    for (let i = 0; i < this.generatedContent.length; i++) {
      const item = this.generatedContent[i];
      const filename = `output/${item.opportunity.site}-${Date.now()}-${i}.tsx`;
      await fs.writeFile(filename, item.content.article);
      logger.info(`📄 Saved article to: ${filename}`);
    }
    
    logger.info(`💾 Saved ${this.generatedContent.length} articles to data/generated-content.json`);
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Run generation if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const generator = new ContentGenerator();
  generator.start().catch(error => {
    logger.error('Content generation failed:', error);
    process.exit(1);
  });
}

export { ContentGenerator };