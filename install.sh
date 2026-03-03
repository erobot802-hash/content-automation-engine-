#!/bin/bash

# One-line installer for Multi-Site Content Engine
# Usage: curl -sSL https://raw.githubusercontent.com/your-repo/install.sh | bash

echo "🤖 Multi-Site Content Engine Installer"
echo "======================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed."
    echo "📥 Install Node.js from: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed  
if ! command -v npm &> /dev/null; then
    echo "❌ npm is required but not installed."
    exit 1
fi

# Clone or download the project
if [ -d "content-automation-engine" ]; then
    echo "📁 Directory exists, updating..."
    cd content-automation-engine
    git pull 2>/dev/null || echo "⚠️  Not a git repository, manual update needed"
else
    echo "📥 Downloading Multi-Site Content Engine..."
    
    # If git is available, clone the repo
    if command -v git &> /dev/null; then
        git clone https://github.com/your-username/content-automation-engine.git
        cd content-automation-engine
    else
        # Fallback: download and extract zip
        echo "⚠️  Git not found, downloading zip archive..."
        curl -L -o content-engine.zip https://github.com/your-username/content-automation-engine/archive/main.zip
        unzip content-engine.zip
        mv content-automation-engine-main content-automation-engine
        cd content-automation-engine
        rm ../content-engine.zip
    fi
fi

# Run setup
echo "⚙️ Running setup..."
chmod +x setup.sh
./setup.sh

echo ""
echo "🎉 Installation complete!"
echo ""
echo "🚀 Quick start:"
echo "   1. Edit .env with your API keys"
echo "   2. npm start"
echo "   3. Visit http://localhost:3000/dashboard"
echo ""
echo "📚 Documentation: ./DEPLOYMENT.md"
echo "💡 Examples: ./EXAMPLE_OUTPUT.md"
echo ""
echo "🔧 Test your setup:"
echo "   npm run monitor    # Test monitoring"  
echo "   npm run generate   # Test content generation"
echo ""