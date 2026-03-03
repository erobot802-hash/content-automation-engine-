# 🚀 Multi-Site Content Engine - Deployment Guide

## Quick Start (Local Development)

1. **Clone and setup:**
   ```bash
   cd content-automation-engine
   ./setup.sh
   ```

2. **Configure API keys in .env:**
   ```bash
   # Required
   ANTHROPIC_API_KEY=your_claude_api_key
   GITHUB_TOKEN=your_github_token
   
   # Recommended  
   PERPLEXITY_API_KEY=your_perplexity_key
   SLACK_WEBHOOK_URL=your_slack_webhook
   
   # Your affiliate IDs
   DIGITAL_OCEAN_AFFILIATE_ID=64be5a9e93fb
   AWS_AFFILIATE_ID=bestprod0fcf1-20
   ```

3. **Test the system:**
   ```bash
   # Test monitoring
   npm run monitor
   
   # Test content generation
   npm run generate
   
   # Start full system
   npm start
   ```

4. **View dashboard:**
   Open http://localhost:3000/dashboard

## 🌍 Production Deployment (Railway)

### Option 1: One-Click Deploy
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/your-template)

### Option 2: Manual Deploy

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Deploy:**
   ```bash
   railway link  # Link to existing project or create new
   railway up    # Deploy the application
   ```

3. **Set environment variables:**
   ```bash
   railway variables set ANTHROPIC_API_KEY=your_key
   railway variables set GITHUB_TOKEN=your_token
   railway variables set PERPLEXITY_API_KEY=your_key
   # ... etc
   ```

4. **Monitor deployment:**
   ```bash
   railway logs
   railway status
   ```

## ⚙️ Configuration Guide

### Required Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ANTHROPIC_API_KEY` | Claude API for content generation | Yes |
| `GITHUB_TOKEN` | GitHub API for repo monitoring | Yes |
| `PERPLEXITY_API_KEY` | Research and fact-checking | Recommended |
| `SLACK_WEBHOOK_URL` | Daily reports and alerts | Optional |

### Site Configuration

Edit `src/config/sites.js` to:
- Add/remove monitoring sources
- Adjust content generation settings
- Modify publishing schedules
- Update affiliate links

### Monitoring Schedules

Default schedules (configurable in `src/index.js`):
- **Monitoring:** Every 6 hours
- **Content Generation:** Every 12 hours  
- **Full Cycle:** Daily at 6 AM
- **Reports:** Daily at 7 AM

## 📊 Monitoring & Alerts

### Dashboard
- Local: http://localhost:3000/dashboard
- Production: https://your-railway-app.railway.app/dashboard

### Slack Integration
Add webhook URL to receive:
- Daily performance reports
- Content generation summaries
- Error alerts and system status

### Log Files
- `logs/content-engine.log` - Main application log
- `logs/content-monitor.log` - Monitoring activity
- `logs/content-generator.log` - Generation activity

## 🔧 Customization

### Adding New Sites

1. **Update `src/config/sites.js`:**
   ```javascript
   mynewsite: {
     name: 'My New Site',
     domain: 'mynewsite.com',
     contentStyle: 'business_narrative',
     monitors: [
       { type: 'reddit', subreddits: ['myindustry'] }
     ]
   }
   ```

2. **Add content templates** in the `contentTypes` array

3. **Configure affiliate links** in content generation

### Adding New Monitor Sources

1. **Implement monitor method** in `src/monitor.js`
2. **Add configuration** in site config
3. **Test with specific sites** that need the monitoring

### Customizing Content Generation

- **Modify prompts** in `src/generate.js`
- **Add new content frameworks** in `src/config/sites.js`
- **Adjust quality validation** rules
- **Add new affiliate link patterns**

## 🚨 Troubleshooting

### Common Issues

**"No opportunities found"**
- Check API keys are set correctly
- Verify GitHub token has repo access
- Check internet connectivity for RSS/API calls

**"Content generation failed"**
- Verify Anthropic API key is valid
- Check Claude API rate limits
- Review error logs for specific issues

**"Dashboard not loading"**
- Ensure port 3000 is available
- Check if Express dependencies installed
- Review console logs for errors

### Debug Mode
```bash
DEBUG=* npm start  # Verbose logging
npm run monitor -- --debug  # Monitor debugging
```

### Performance Optimization

**High API Usage:**
- Reduce monitoring frequency
- Implement caching for repeated requests
- Use batch processing for multiple requests

**Memory Issues:**
- Implement content cleanup routines
- Limit concurrent processing
- Add memory monitoring alerts

## 📈 Scaling & Advanced Features

### Multi-Instance Deployment
- Use Redis for shared state
- Implement job queuing (Bull/Agenda)
- Add load balancing for dashboard

### Advanced Monitoring
- Add Prometheus metrics
- Implement health checks
- Set up uptime monitoring

### Content Publishing Integration
- Auto-publish to WordPress/Ghost
- Git-based publishing to Vercel/Netlify
- CMS API integration

### Analytics & Optimization
- Track content performance metrics
- A/B test headlines and structures
- Optimize based on engagement data

## 🔒 Security Considerations

- **API Key Management:** Use environment variables, never commit keys
- **Rate Limiting:** Implement exponential backoff for APIs
- **Input Validation:** Sanitize all external data sources
- **Access Control:** Restrict dashboard access in production
- **Logging:** Avoid logging sensitive information

## 💰 Cost Management

### API Usage Optimization
- **Claude API:** ~$0.50-2.00 per article (depending on length)
- **Perplexity:** ~$0.10-0.30 per research query
- **GitHub API:** Free tier sufficient for most use cases

### Expected Monthly Costs
- **Light usage** (5 articles/week): $50-100
- **Medium usage** (15 articles/week): $150-300  
- **Heavy usage** (30+ articles/week): $300-600

### Cost Reduction Tips
- Cache research data to avoid repeated API calls
- Use scheduled generation to batch requests
- Implement intelligent content deduplication
- Monitor usage and set budget alerts

---

## 🎯 Success Metrics

Track these KPIs to measure your digital marketing employee's performance:

- **Content Output:** Articles generated per week
- **Quality Scores:** Validation scores and manual review ratings
- **Traffic Impact:** Organic traffic increases to target sites
- **Engagement:** Time on page, bounce rates for generated content
- **Revenue:** Affiliate conversions and lead generation
- **Cost Efficiency:** Revenue per dollar spent on AI APIs

The goal is building a system that generates more revenue than it costs while maintaining content quality that builds long-term audience trust and authority.