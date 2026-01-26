# Deployment Guide for Render

This guide will help you deploy the Smart Photo Sorter application to Render.

## Prerequisites

- A GitHub account
- A Render account (sign up at https://render.com)
- Your code pushed to a GitHub repository

## Deployment Steps

### 1. Prepare Your Repository

Make sure all your code is committed and pushed to GitHub:

```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### 2. Deploy on Render

#### Option A: Using Render Dashboard (Recommended)

1. **Log in to Render**
   - Go to https://dashboard.render.com
   - Sign in or create an account

2. **Create a New Web Service**
   - Click "New +" button
   - Select "Web Service"
   - Connect your GitHub account if not already connected
   - Select your repository: `smart-photo-sorter`

3. **Configure the Service**
   - **Name**: `smart-photo-sorter` (or your preferred name)
   - **Environment**: `Node`
   - **Region**: Choose closest to your users
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: Leave empty (root of repo)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Choose a plan (Free tier available)

4. **Environment Variables** (Optional)
   - `NODE_ENV`: `production`
   - `PORT`: Will be automatically set by Render (no need to set manually)

5. **Click "Create Web Service"**
   - Render will start building and deploying your app
   - Wait for the build to complete (usually 2-5 minutes)

#### Option B: Using render.yaml (Infrastructure as Code)

If you prefer using the `render.yaml` file:

1. **Push render.yaml to your repository** (already included)
2. **In Render Dashboard**:
   - Go to "New +" → "Blueprint"
   - Connect your repository
   - Render will automatically detect and use `render.yaml`

### 3. Verify Deployment

1. Once deployment is complete, Render will provide a URL like:
   - `https://smart-photo-sorter.onrender.com`
   
2. **Test the application**:
   - Open the provided URL in your browser
   - Test single image analysis
   - Test folder processing
   - Verify download functionality

### 4. Custom Domain (Optional)

1. In your Render service dashboard:
   - Go to "Settings" → "Custom Domains"
   - Add your custom domain
   - Follow DNS configuration instructions

## Important Notes

### File Upload Limits

- Render free tier has limitations on file uploads
- For production use, consider upgrading to a paid plan
- Large file uploads may timeout on free tier

### Temporary Files

- Uploaded files are stored temporarily in `backend/uploads/`
- Files are automatically cleaned up after processing
- Render's filesystem is ephemeral (files are lost on restart)

### Environment Variables

The app automatically detects the environment:
- **Development**: Uses `http://localhost:3000` for API calls
- **Production**: Uses the current origin (Render URL) for API calls

### Monitoring

- Check Render logs for any errors
- Monitor service health in Render dashboard
- Set up alerts for service downtime

## Troubleshooting

### Build Fails

- Check that all dependencies are in `package.json`
- Verify Node.js version compatibility (requires Node 18+)
- Check build logs in Render dashboard

### App Doesn't Start

- Verify `start` script in `package.json`
- Check that `PORT` environment variable is being used
- Review application logs in Render dashboard

### API Calls Fail

- Verify the frontend is using the correct API URL
- Check CORS settings (already configured)
- Ensure all routes are properly set up

### File Upload Issues

- Check file size limits
- Verify multer configuration
- Check available disk space

## Updating Your Deployment

To update your deployed app:

1. Push changes to your GitHub repository
2. Render will automatically detect changes and redeploy
3. Or manually trigger a deploy from Render dashboard

## Support

- Render Documentation: https://render.com/docs
- Render Status: https://status.render.com
- Render Community: https://community.render.com
