# GitHub Deployment Setup Script
# Run this after restarting VS Code

# Step 1: Configure Git (replace with your GitHub info)
# git config --global user.name "Your Name"
# git config --global user.email "your.email@example.com"

# Step 2: Initialize repository
git init

# Step 3: Add all files
git add .

# Step 4: Make initial commit
git commit -m "Initial commit - Expiry Tracker application"

# Step 5: Create repository on GitHub first, then run:
# git remote add origin https://github.com/YOUR_USERNAME/expiry-tracker.git
# git branch -M main
# git push -u origin main

echo "✅ Local repository initialized!"
echo "🌐 Next: Create repository on GitHub at https://github.com/new"
echo "📝 Repository name: expiry-tracker"
echo "🔓 Make it public"
echo "❌ Don't initialize with README"
