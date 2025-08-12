# Quick Start Guide - GitHub Deployment

## After Restarting VS Code:

### 1. Verify Git Installation
```bash
git --version
```

### 2. Configure Git (replace with your info)
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 3. Initialize Local Repository
```bash
git init
git add .
git commit -m "Initial commit - Expiry Tracker application"
```

### 4. Create GitHub Repository
1. Go to: https://github.com/new
2. Repository name: `expiry-tracker`
3. Make it **Public**
4. **DON'T** initialize with README
5. Click "Create repository"

### 5. Connect and Push
```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/expiry-tracker.git
git branch -M main
git push -u origin main
```

### 6. Enable GitHub Pages
1. Go to your repository on GitHub
2. Click "Settings" tab
3. Scroll to "Pages" in sidebar
4. Under "Source", select "GitHub Actions"
5. Wait for deployment (3-5 minutes)
6. Your site will be live at: `https://YOUR_USERNAME.github.io/expiry-tracker/`

## Your app is already configured and ready! 🚀

- ✅ Static export enabled
- ✅ GitHub Actions workflow created
- ✅ Build scripts ready
- ✅ Static files generated in `out/` folder

## Need Help?
- Check DEPLOYMENT.md for detailed instructions
- Test locally at: http://localhost:8080 (if serve is still running)
