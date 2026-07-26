#!/bin/bash

# Release script for One-Push
# Usage: ./scripts/release.sh <version>
# Example: ./scripts/release.sh 1.1.0

set -e

if [ -z "$1" ]; then
  echo "Error: Version argument required"
  echo "Usage: ./scripts/release.sh <version>"
  echo "Example: ./scripts/release.sh 1.1.0"
  exit 1
fi

NEW_VERSION="$1"
REPO_URL="https://github.com/jeffersonRBatistaV/One-Push"

echo "🚀 Starting release for version $NEW_VERSION"

# Validate version format
if ! [[ "$NEW_VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Error: Invalid version format. Use X.Y.Z (e.g., 1.1.0)"
  exit 1
fi

# Get current build number and increment it
CURRENT_BUILD=$(node -p "require('./version.json').buildNumber")
NEW_BUILD=$((CURRENT_BUILD + 1))

echo "📦 Build number: $CURRENT_BUILD → $NEW_BUILD"

# Update version.json
node -e "
const fs = require('fs');
const version = JSON.parse(fs.readFileSync('version.json', 'utf8'));
version.version = '$NEW_VERSION';
version.buildNumber = $NEW_BUILD;
fs.writeFileSync('version.json', JSON.stringify(version, null, 2) + '\n');
"

# Update app.json
node -e "
const fs = require('fs');
const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
app.expo.version = '$NEW_VERSION';
if (app.expo.android) {
  app.expo.android.versionCode = $NEW_BUILD;
}
fs.writeFileSync('app.json', JSON.stringify(app, null, 2) + '\n');
"

echo "📝 Updated version.json and app.json"

# Stage changes
git add version.json app.json

# Commit
git commit -m "chore: release v$NEW_VERSION (build $NEW_BUILD)"

# Tag
git tag -a "v$NEW_VERSION" -m "Release v$NEW_VERSION"

# Push
git push origin master
git push origin "v$NEW_VERSION"

echo "✅ Changes pushed to repository"

# Create GitHub release
echo "📦 Creating GitHub release..."
if command -v gh &> /dev/null; then
  gh release create "v$NEW_VERSION" \
    --title "v$NEW_VERSION" \
    --notes "## v$NEW_VERSION (Build $NEW_BUILD)

### Changelog
- Version $NEW_VERSION

### Installation
Download the latest build from the releases page or update through the app." \
    --target master
  echo "✅ GitHub release created: $REPO_URL/releases/tag/v$NEW_VERSION"
else
  echo "⚠️  GitHub CLI (gh) not installed. Create release manually at:"
  echo "   $REPO_URL/releases/new?tag=v$NEW_VERSION"
fi

echo ""
echo "🎉 Release v$NEW_VERSION completed successfully!"
echo "📱 Users will be notified of the update on next app launch."
