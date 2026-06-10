# TruthLens — AI Media Analyzer for Gen Z

> **See the Bias. Think Clearly.**
>
> Built for Louisiana. Powered by 4 real-time APIs.

TruthLens is an AI-powered media credibility scanner designed for Gen Z and young voters in Louisiana. It analyzes news articles, social media posts, and URLs to surface bias, emotional language, factual claims, and overall credibility — without ever labeling anything as simply "true" or "false."

---

## Features

| Feature | Description |
|---------|-------------|
| **AI-Powered Analysis** | Analyzes content via Claude (Anthropic) for bias detection, emotional language, fact-checking, and credibility scoring |
| **4 Data Sources** | Aggregates data from Media Bias / Fact Check (MBFC), Google Fact Check API, NewsAPI, and Anthropic Claude |
| **Live News Feed** | Browse recent headlines by category (Health, Tech, Science, Politics, Business) and analyze credibility with one click |
| **Guest Mode** | Try 2 free analyses without signing up. After that, create an account to unlock unlimited scans |
| **Auth & History** | Sign up with email/password. Save your analysis history and flag articles for later |
| **Multilingual** | Automatic language detection with English-normalized scoring |
| **Share Results** | Generate shareable result cards for social media |
| **Methodology Transparency** | Clear explanation of how the TruthLens Credibility Score (TCS) is calculated |

---

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS + shadcn/ui
- **Animations:** Framer Motion
- **Backend:** Supabase (Edge Functions + PostgreSQL)
- **Auth:** Supabase Auth (email/password)
- **AI:** Anthropic Claude + Google Fact Check + NewsAPI + MBFC
- **State:** TanStack Query + React Context

---

## Screenshots

### Homepage
> Deep navy theme with floating orbs, animated pulsing badge, and multi-tab input card (Paste Article, News URL, Social Media Post).

### Live News Feed
> Browse headlines by genre — Politics, Health, Science, Tech, Business — and analyze any headline instantly.

### Results Dashboard
> Interactive score ring, component breakdown bars, bias & consensus analysis, and shareable cards.

---

## Getting Started

### Prerequisites

- Node.js 18+ & npm or bun
- A Supabase project (for backend + auth)

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd truthlens

# Install dependencies
bun install

# Set up environment variables
# Create a .env file with your Supabase credentials:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key

# Start the development server
bun run dev
```

---

## Project Structure

```
src/
  components/       # Reusable UI components
  components/ui/    # shadcn/ui components
  contexts/         # React contexts (language, etc.)
  hooks/            # Custom hooks (auth, etc.)
  lib/              # Utilities & helpers
  pages/            # Route pages
  types/            # TypeScript types

supabase/
  functions/        # Edge Functions
    analyze-credibility/   # Main analysis pipeline
    recent-news/           # NewsAPI headline fetcher
  migrations/       # Database schema migrations
```

---

## TruthLens Credibility Score (TCS)

The overall score is a weighted aggregation of four sub-scores:

| Component | Weight | Source |
|-----------|--------|--------|
| **Source Reliability** | 35% | MBFC reputation data |
| **Factual Consensus** | 30% | Google Fact Check + NewsAPI |
| **Bias Detection** | 20% | Claude AI analysis |
| **Language Neutrality** | 15% | Emotional language analysis |

Score interpretation:
- **0–30:** High Risk — Significant concerns
- **31–50:** Caution Advised — Verify independently
- **51–70:** Generally Credible — Some caveats apply
- **71–90:** Highly Credible — Strong indicators
- **91–100:** Exceptionally Credible — Verified information

---

## Rate Limiting

Authenticated users are limited to **20 analyses per day** to manage API costs. Guests receive **2 free analyses** before being asked to sign up.

---

## Row Level Security

Both `analyses` and `flagged_articles` tables are protected with RLS policies so users can only access their own data.

---

## API Integrations

| API | Purpose |
|-----|---------|
| **Anthropic Claude** | AI analysis, verdict generation, text summarization |
| **Google Fact Check API** | Claim matching and fact-check database |
| **NewsAPI** | Headline aggregation and consensus checking |
| **Media Bias / Fact Check (MBFC)** | Source reliability and bias ratings |

---

## License

MIT — Built for the Louisiana community.

---

## Credits

- Designed & developed via [Lovable](https://lovable.dev)
- AI analysis powered by Anthropic Claude
- Data sources: Google Fact Check, NewsAPI, MBFC
