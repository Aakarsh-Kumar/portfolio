# Sanity CMS Setup Guide

The Flask app (`app.py`) reads content from **Sanity Content Lake** when `SANITY_PROJECT_ID` is configured, and automatically falls back to `data/portfolio.json` if Sanity is not configured or unreachable. All `visibility: "private"` fields are still stripped server-side before rendering or exposing `/api/portfolio`.

## 1. Create a Sanity Project
1. Go to [sanity.io/manage](https://www.sanity.io/manage) and create a project (dataset: `production`).
2. Copy your **Project ID**.
3. Under **API &rarr; Tokens**, create a token with **Editor** permissions (only needed for seeding, or **Viewer** if your dataset is private).

## 2. Configure Environment Variables
Add these to `.env` (for local dev) and to your Vercel Project Settings:

```env
SANITY_PROJECT_ID=your_project_id
SANITY_DATASET=production
SANITY_API_VERSION=2024-01-01
SANITY_CACHE_TTL=60
# Optional: only needed if dataset is private
# SANITY_API_TOKEN=your_viewer_token
# Optional: protects POST /api/sanity-webhook
# SANITY_WEBHOOK_SECRET=a_random_secret_string
```

For Sanity Studio (`sanity/`):
```env
SANITY_STUDIO_PROJECT_ID=your_project_id
SANITY_STUDIO_DATASET=production
```

## 3. Seed Your Existing Data into Sanity
From the `sanity/` directory:
```bash
cd sanity
npm install
set SANITY_PROJECT_ID=your_project_id
set SANITY_API_TOKEN=your_editor_token
npm run seed
```
This imports `data/portfolio.json` into Sanity as the singleton `portfolio` document.

## 4. Run or Deploy Sanity Studio
```bash
cd sanity
npm run dev      # Local Studio at http://localhost:3333
npm run deploy   # Host Studio at https://<name>.sanity.studio
```

## 5. Instant Cache Refresh Webhook (Optional)
In Sanity Manage &rarr; **API &rarr; Webhooks**, add a webhook on `Create / Update`:
- **URL**: `https://aakarsh.is-a.dev/api/sanity-webhook`
- **HTTP Header**: `X-Sanity-Secret: <your SANITY_WEBHOOK_SECRET>`

When you click **Publish** in Sanity Studio, Flask clears its in-memory cache immediately.
