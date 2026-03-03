#!/bin/bash

echo "🧪 Quick Test - Multi-Site Content Engine"
echo "========================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  Creating .env file from template..."
    cp .env.example .env
    echo "📝 EDIT .env with your API keys before running!"
    echo ""
fi

# Check Node version
echo "📋 Environment Check:"
echo "Node version: $(node --version)"
echo "NPM version: $(npm --version)"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Create required directories
mkdir -p logs data output

echo ""
echo "🚀 Ready to test!"
echo ""
echo "1. Edit .env with your API keys"
echo "2. Run: npm run monitor"  
echo "3. Run: npm run generate"
echo "4. Run: npm start"
echo ""
echo "💡 For Railway deployment, run: railway login && railway up"