# ⚡ HuntGlobal — Live International Job Search for Indian Freshers

> Real-time scraping from 10+ job boards · Visa sponsorship filter · INR salary conversion · Expired/Active labels · Application tracker · AI assistant

---

## 🚀 Quick Start (2 minutes)

### Prerequisites
- **Node.js 18+** → https://nodejs.org (download LTS)

### Step 1 — Start the Backend (Live Scraper)
```bash
cd huntglobal/backend
npm install
node server.js
```
✅ You'll see: `🚀 HuntGlobal API running on http://localhost:3001`

The backend will immediately start scraping all 10 job boards.

### Step 2 — Start the Frontend (in a new terminal)
```bash
cd huntglobal/frontend
npm install
npm run dev
```
✅ Open **http://localhost:3000** in your browser

---

## 📡 Job Sources Scraped (Real-time, every 15 min)

| Source | Type | Jobs |
|--------|------|------|
| 🌐 RemoteOK | Public API | Remote dev jobs worldwide |
| 🇪🇺 Arbeitnow | Public API | EU jobs with visa sponsorship flags |
| 🚀 Remotive | Public API | Remote tech roles |
| 🏔️ Himalayas | Public API | Remote jobs with salary data |
| 🏠 WeWorkRemotely | JSON feed | Remote programming jobs |
| 🔍 FindWork.dev | Public API | International tech roles |
| 💡 The Muse | Public API | Entry-level US jobs |
| 📋 Jobicy | Public API | Remote jobs with salary |
| ✈️ Relocate.me | Scrape | Visa + relocation package jobs |
| 🎯 AuthenticJobs | Public API | Creative tech roles |

---

## ✅ Features

- **Live scraping** — backend hits real job boards, not cached/static data
- **Expired/Active labels** — jobs older than 30 days marked ⚠️ EXPIRED
- **Working search** — searches title, company, skills, location, description
- **Filters** — Visa Sponsored, Relocation, Remote Only, Show Expired
- **INR conversion** — all salaries converted to ₹ (USD, GBP, EUR, SGD, AED, etc.)
- **Application tracker** — Kanban board: Saved → Applied → Screening → Interview → Offer → Rejected
- **AI assistant** — powered by Claude, specialized for Indian freshers going global
- **Scraper status** — live indicator showing which sources succeeded/failed
- **Auto-refresh** — backend caches for 15 min, re-scrapes automatically

---

## 🔧 API Endpoints

```
GET  /api/health           — Check if backend is running
GET  /api/jobs             — Get all jobs (with filters)
GET  /api/jobs?search=react&visa=true&remote=true&sort=salary
POST /api/refresh          — Force re-scrape all sources
GET  /api/sources          — Get scraper status
```

### Filter params:
- `search` — text search across title, company, tags, location, description
- `visa=true` — only visa-sponsored jobs  
- `relocation=true` — only relocation jobs
- `remote=true` — only remote jobs
- `status=active` — hide expired (default)
- `status=expired` — only expired
- `sort=newest` (default) or `sort=salary`
- `country=DE` — filter by country code

---

## 🌍 High-Value Countries Tracked

US, UK, Germany, Netherlands, Canada, Australia, Singapore, UAE, Ireland, Switzerland, Sweden, Norway, Denmark, France, Finland, Portugal, New Zealand, Japan, Spain + Remote

---

## 💱 Currency Rates (INR)

| Currency | Rate |
|----------|------|
| 1 USD | ₹83 |
| 1 GBP | ₹105 |
| 1 EUR | ₹90 |
| 1 SGD | ₹62 |
| 1 AED | ₹22.6 |
| 1 CAD | ₹61 |
| 1 AUD | ₹54 |

---

## 📁 Project Structure

```
huntglobal/
├── backend/
│   ├── server.js          ← Express API + all 10 scrapers
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx         ← Full React app
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🛠️ Troubleshooting

**"Cannot connect to backend"** → Make sure `node server.js` is running in the backend folder

**"0 jobs from RemoteOK"** → Some sources may be rate-limited. Wait 5 min and hit "Refresh Jobs"

**Expired jobs showing** → Click "Show Expired" filter to toggle them on/off

**Search not working** → Search works in real-time — the backend filters by title, company, skills, location and description

---

## 🚀 Deploy to the Internet (Optional)

### Backend → Railway.app (free)
1. Push to GitHub
2. Connect to Railway → deploy `backend/` folder
3. Set `PORT` env variable

### Frontend → Vercel (free)
1. Connect `frontend/` to Vercel
2. Set `VITE_API_URL` to your Railway backend URL

---

*Built for Indian freshers targeting international tech and data analyst roles.*
