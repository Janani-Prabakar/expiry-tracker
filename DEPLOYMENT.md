# GitHub Pages Deployment Guide for Expiry Tracker

## Prerequisites
1. Install Git: Download from https://git-scm.com/download/windows
2. Create a GitHub account if you don't have one
3. Your application is already configured for static export!

## Quick Deployment Steps

### Step 1: Install Git (if not already installed)
```bash
# Download and install Git from: https://git-scm.com/download/windows
# After installation, restart VS Code terminal
```

### Step 2: Initialize Repository and Push to GitHub
```bash
# Initialize git repository
git init

# Add all files
git add .

# Make initial commit
git commit -m "Initial commit - Expiry Tracker application"

# Create repository on GitHub
# Go to https://github.com/new
# Repository name: expiry-tracker (or any name you prefer)
# Make it public
# Don't initialize with README (we already have files)

# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/expiry-tracker.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. Go to your repository on GitHub
2. Click "Settings" tab
3. Scroll down to "Pages" in the left sidebar
4. Under "Source", select "GitHub Actions"
5. The workflow file is already created (`.github/workflows/deploy.yml`)

### Step 4: Automatic Deployment
- Every time you push to the main branch, GitHub Actions will automatically:
  1. Build your Next.js application
  2. Export it as static files
  3. Deploy to GitHub Pages
  4. Your site will be available at: `https://YOUR_USERNAME.github.io/expiry-tracker/`

## Alternative: Manual Deployment (No Git Required)

If you prefer not to use Git, you can deploy manually:

### Option A: Direct Upload to GitHub
1. Create a new repository on GitHub
2. Upload the entire `out` folder contents to the repository
3. Enable GitHub Pages from Settings > Pages > Deploy from branch > main

### Option B: Use Other Free Hosting Services

#### Railway.app (Recommended)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

#### Netlify Drop
1. Go to https://app.netlify.com/drop
2. Drag and drop your `out` folder
3. Get instant public URL

#### Vercel (Alternative to GitHub)
```bash
# Install Vercel CLI (already installed)
npx vercel login
npx vercel --prod
```

## Your Application is Ready!

### What's Been Configured:
- ✅ Static export enabled in `next.config.js`
- ✅ GitHub Actions workflow created
- ✅ Build scripts updated in `package.json`
- ✅ Application builds successfully
- ✅ Static files generated in `out/` folder

### Features Working in Static Export:
- ✅ All pages and components
- ✅ Receipt scanner (simplified version)
- ✅ Dashboard functionality
- ✅ User interface
- ✅ Client-side routing

### Limitations of Static Export:
- ❌ API routes (authentication will be client-side only)
- ❌ Server-side rendering features
- ❌ Real-time database features

## Post-Deployment Steps

After your site is live:

1. **Test the Application**: Visit your GitHub Pages URL
2. **Custom Domain** (Optional): You can add a custom domain in GitHub Pages settings
3. **Updates**: Just push changes to GitHub, and they'll auto-deploy

## Troubleshooting

If deployment fails:
1. Check the Actions tab in your GitHub repository
2. Ensure all dependencies are properly listed in `package.json`
3. The build logs will show any errors

## Next Steps for Enhanced Features

For full functionality including backend features:
1. **Deploy to Railway/Render**: For server-side features
2. **Add Database**: Use Supabase or Firebase for data persistence
3. **Authentication**: Implement proper auth service

Your application is production-ready for static deployment!
