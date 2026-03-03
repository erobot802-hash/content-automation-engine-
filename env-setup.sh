#!/bin/bash

echo "⚙️ Setting up Environment Variables for Railway"
echo "=============================================="

echo "🔑 Setting your affiliate IDs..."
railway variables set DIGITAL_OCEAN_AFFILIATE_ID="64be5a9e93fb"
railway variables set AWS_AFFILIATE_ID="bestprod0fcf1-20"

echo "⏰ Setting timezone..."
railway variables set TZ="America/New_York"

echo "✅ Basic variables set!"
echo ""
echo "🚨 CRITICAL: You still need to set these manually:"
echo ""
echo "Required for the system to work:"
echo "  railway variables set ANTHROPIC_API_KEY=\"your_claude_api_key_here\""
echo "  railway variables set GITHUB_TOKEN=\"your_github_token_here\""
echo ""
echo "Optional but recommended:"
echo "  railway variables set PERPLEXITY_API_KEY=\"your_perplexity_key_here\""
echo "  railway variables set SLACK_WEBHOOK_URL=\"your_slack_webhook_here\""
echo ""
echo "📋 Get your API keys from:"
echo "  • Claude API: https://console.anthropic.com"
echo "  • GitHub Token: https://github.com/settings/tokens"
echo "  • Perplexity API: https://www.perplexity.ai/settings/api"
echo ""