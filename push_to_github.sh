#!/bin/bash

# Non-interactive script for GitHub Cloud Build
echo "--------------------------------------------------"
echo "🚀 GitHub Cloud Build - Environment Mode"
echo "--------------------------------------------------"

# 1. Auto-detect from environment/git config
GH_USER=$(git config user.name)
GH_EMAIL=$(git config user.email)
REPO_NAME="repair-app"

# Check if we have the basics
if [ -z "$GH_USER" ]; then
    GH_USER="nssuwan186-dev"
fi

if [ -z "$GH_EMAIL" ]; then
    GH_EMAIL="nssuwan186@gmail.com"
fi

echo "👤 User: $GH_USER ($GH_EMAIL)"
echo "📦 Repo: $REPO_NAME"

# 2. Token Check - Check environment variable first
if [ -z "$GH_TOKEN" ]; then
    # If not in environment, we check if it's saved in a local file or ask once
    if [ -f ~/.github_token ]; then
        GH_TOKEN=$(cat ~/.github_token)
        echo "🔑 Token loaded from ~/.github_token"
    else
        echo "❌ GH_TOKEN not found in environment or ~/.github_token"
        read -s -p "Please enter your GitHub Token (will be saved for next time): " GH_TOKEN
        echo ""
        echo "$GH_TOKEN" > ~/.github_token
        chmod 600 ~/.github_token
    fi
fi

# 3. Create Repository using GitHub API
echo "🌐 Creating repository on GitHub..."
CREATE_RES=$(curl -s -H "Authorization: token $GH_TOKEN" \
    -d "{\"name\":\"$REPO_NAME\", \"private\":false}" \
    https://api.github.com/user/repos)

if echo "$CREATE_RES" | grep -q "\"name\": \"$REPO_NAME\""; then
    echo "✅ Repository ready!"
else
    # Check if it already exists (422 error)
    if echo "$CREATE_RES" | grep -q "already exists"; then
        echo "ℹ️ Repository already exists, proceeding to push..."
    else
        echo "❌ API Error: $(echo "$CREATE_RES" | grep -oP '"message":\s*"\K[^"]*')"
        exit 1
    fi
fi

# 4. Git Push
echo "📤 Pushing code to GitHub..."

# Force setup remote with token
git remote remove origin 2>/dev/null
git remote add origin "https://$GH_USER:$GH_TOKEN@github.com/$GH_USER/$REPO_NAME.git"

git add .
git commit -m "Automated cloud build push" --allow-empty
git branch -M main
git push -u origin main -f

echo "--------------------------------------------------"
echo "🎉 Build Triggered!"
echo "Check progress: https://github.com/$GH_USER/$REPO_NAME/actions"
echo "--------------------------------------------------"
