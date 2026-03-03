#!/bin/bash

echo "🚀 Deploying Multi-Site Content Engine to Railway"
echo "================================================"

# Check if railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "📦 Installing Railway CLI..."
    npm install -g @railway/cli
fi

echo "🔑 Step 1: Authentication"
echo "This will open your browser for Railway login..."
read -p "Press Enter to continue..."

railway login

echo ""
echo "🏗️  Step 2: Create Project"
echo "Creating new Railway project..."

railway link

echo ""
echo "🚀 Step 3: Deploy"  
echo "Uploading and deploying your content engine..."

railway up

echo ""
echo "⚙️  Step 4: Environment Variables"
echo "You need to set these environment variables:"
echo ""
echo "Required:"
echo "  railway variables set ANTHROPIC_API_KEY=\"your_claude_key\""  
echo "  railway variables set GITHUB_TOKEN=\"your_github_token\""
echo ""
echo "Your affiliate IDs:"
echo "  railway variables set DIGITAL_OCEAN_AFFILIATE_ID=\"64be5a9e93fb\""
echo "  railway variables set AWS_AFFILIATE_ID=\"bestprod0fcf1-20\""
echo ""
echo "Optional:"
echo "  railway variables set PERPLEXITY_API_KEY=\"your_perplexity_key\""
echo "  railway variables set SLACK_WEBHOOK_URL=\"your_slack_webhook\""
echo ""
echo "🎯 Next: Set these variables and check your dashboard!"
echo ""

# Get the domain
railway domain

echo ""
echo "✅ Deployment complete!"
echo "📊 Dashboard: https://your-app.up.railway.app/dashboard"
echo "📋 Logs: railway logs --tail"
echo "📈 Status: railway status"