#!/bin/bash

# OpenClaw Cost Calculator - Deploy Script
# Pushes changes to GitHub Pages

echo "🚀 Deploying OpenClaw Cost Calculator..."

# Navigate to project directory
cd "$(dirname "$0")"

# Add all changes
git add -A

# Commit with timestamp
COMMIT_MSG="Deploy: $(date '+%Y-%m-%d %H:%M:%S')"
echo "💬 Commit message: $COMMIT_MSG"
git commit -m "$COMMIT_MSG"

# Push to GitHub
echo "📤 Pushing to GitHub..."
git push origin main

# Wait for deployment
echo "⏳ Waiting for GitHub Pages to build..."
sleep 10

# Check deployment status
SITE_URL="https://jgurneyutah00-hue.github.io/openclawcost.github.io/"
echo "🌐 Checking deployment at $SITE_URL"

# Try to fetch the site
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$SITE_URL")

if [ "$STATUS" = "200" ]; then
    echo "✅ Deployment successful!"
    echo "🌐 Live at: $SITE_URL"
else
    echo "⏳ Site returning HTTP $STATUS - may still be building"
    echo "🌐 Check manually at: $SITE_URL"
fi

echo "✨ Done!"