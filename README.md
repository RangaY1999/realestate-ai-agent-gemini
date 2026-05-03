# EstateIQ — Real Estate AI Agent (FREE with Gemini)

AI-powered real estate search built with React + Vite.
Uses **Google Gemini** with automatic model fallback — completely FREE.

## Get Your Free API Key (30 seconds)

1. Go to https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key" — done!

## Quick Start

```bash
npm install
cp .env.example .env
# Open .env → paste: VITE_GEMINI_API_KEY=AIza...your_key
npm run dev
# Open http://localhost:5173
```

## If You Get a Quota Error

The app automatically tries these models in order:
1. `gemini-1.5-flash` (with Google Search)
2. `gemini-1.5-flash-8b` (lighter, higher quota)
3. `gemini-1.0-pro` (fallback)

If all are exhausted:
- Wait 1–2 minutes and retry (free tier resets per minute)
- Or create a new Google account for a fresh key
- Or add billing at aistudio.google.com (very cheap, ~$0.002/search)

## Deploy to Vercel (Free)

1. Push to GitHub
2. vercel.com → New Project → import repo
3. Add env var: `VITE_GEMINI_API_KEY` = your key
4. Deploy

## Free Tier Limits (gemini-1.5-flash)
- 15 requests/minute
- 1,500 requests/day
- No credit card required
