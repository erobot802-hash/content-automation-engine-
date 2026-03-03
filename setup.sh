#!/bin/bash

# Multi-Site Content Engine Setup Script
echo "🚀 Setting up Multi-Site Content Automation Engine..."

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  IMPORTANT: Edit .env file with your actual API keys!"
    echo "   Required keys: ANTHROPIC_API_KEY, GITHUB_TOKEN"
    echo "   Optional: PERPLEXITY_API_KEY, SLACK_WEBHOOK_URL, etc."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create required directories
echo "📁 Creating required directories..."
mkdir -p logs data output

# Initialize git if not already initialized
if [ ! -d .git ]; then
    echo "🔄 Initializing git repository..."
    git init
    echo "logs/" >> .gitignore
    echo "data/" >> .gitignore
    echo "output/" >> .gitignore
    echo ".env" >> .gitignore
    echo "node_modules/" >> .gitignore
    git add .
    git commit -m "Initial commit - Multi-Site Content Engine"
fi

echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Edit .env file with your API keys"
echo "2. Test locally: npm run monitor"
echo "3. Run full system: npm start"
echo "4. Deploy to Railway: railway deploy"
echo ""
echo "📊 Dashboard will be available at: http://localhost:3000/dashboard"
echo ""
echo "🔧 Available commands:"
echo "  npm start      - Start full automation engine"
echo "  npm run monitor - Run monitoring only" 
echo "  npm run generate - Run content generation only"
echo "  npm run dashboard - Start dashboard only"
echo ""