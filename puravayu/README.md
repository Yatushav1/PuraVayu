# 🌬️ PuraVayu — AI-Powered Hyperlocal Pollution Monitoring Platform

<div align="center">
  <img src="public/favicon.svg" alt="PuraVayu Logo" width="80" />
  <h3>Breathe Cleaner. Report Smarter. Act Together.</h3>
  <p>
    <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite" />
    <img src="https://img.shields.io/badge/Tailwind-4-38BDF8?logo=tailwindcss" />
    <img src="https://img.shields.io/badge/Firebase-10-FFCA28?logo=firebase" />
    <img src="https://img.shields.io/badge/Gemini_AI-1.5-4285F4?logo=google" />
    <img src="https://img.shields.io/badge/Vercel-Hosted-000000?logo=vercel" />
  </p>
</div>

---

## 🎯 What is PuraVayu?

PuraVayu is a **production-ready AI-powered platform** that enables citizens to report pollution and empowers municipal officers to take data-driven action — all powered by Google's Gemini AI for intelligent analysis, prediction, and simulation.

### The Problem
- 🇮🇳 India has 21 of the world's 30 most polluted cities
- Citizens have no simple way to report hyper-local pollution
- Municipal officers lack real-time, actionable pollution intelligence
- No predictive tooling for intervention planning

### Our Solution
An end-to-end platform where:
1. Citizens **snap & submit** pollution photos → AI instantly analyzes
2. Officers get **intelligent dashboards** with prioritized actionable reports  
3. **Gemini AI** predicts AQI, simulates interventions, provides root cause analysis
4. Everyone stays informed with **smart hyperlocal alerts**

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Firebase project (free tier works)
- Gemini API key (free from Google AI Studio)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/puravayu.git
cd puravayu

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Firebase and Gemini credentials

# Run development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Demo Access (No setup needed)
- Click **"Demo Citizen"** on login page → Citizen dashboard
- Click **"Demo Officer"** on login page → Officer dashboard

---

## 🏗️ Project Architecture

```
puravayu/
├── src/
│   ├── components/
│   │   ├── ai/
│   │   │   └── Chatbot.jsx          # Gemini-powered chat widget
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx          # Collapsible navigation
│   │   │   └── Header.jsx           # Top bar with AQI widget
│   │   └── ui/
│   │       ├── AQIGauge.jsx         # Animated AQI dial
│   │       ├── ReportCard.jsx       # Report preview card
│   │       └── StatCard.jsx         # KPI stat card
│   ├── config/
│   │   ├── firebase.js              # Firebase initialization
│   │   └── gemini.js                # Gemini AI configuration + prompts
│   ├── data/
│   │   └── dummyData.js             # Rich demo dataset
│   ├── layouts/
│   │   └── AppLayout.jsx            # Main app shell with sidebar
│   ├── pages/
│   │   ├── LandingPage.jsx          # Public marketing page
│   │   ├── auth/
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── citizen/
│   │   │   ├── CitizenDashboard.jsx # AQI gauge, charts, quick actions
│   │   │   ├── SubmitReport.jsx     # AI-powered report submission
│   │   │   ├── MyReports.jsx        # Report list with filters
│   │   │   └── Leaderboard.jsx      # Gamification board
│   │   ├── officer/
│   │   │   ├── OfficerDashboard.jsx # Analytics overview
│   │   │   ├── InterventionSimulator.jsx  # ★ AI simulation
│   │   │   └── Analytics.jsx        # Deep analytics
│   │   ├── shared/
│   │   │   ├── PollutionMap.jsx     # Interactive Leaflet map
│   │   │   ├── AQIPrediction.jsx    # 24h forecast
│   │   │   ├── ReportDetail.jsx     # Full report view + QR
│   │   │   ├── Alerts.jsx           # Smart notifications
│   │   │   └── SearchPage.jsx       # Multi-filter search
│   │   └── admin/
│   │       └── AdminPanel.jsx       # Platform management
│   ├── services/
│   │   ├── authService.js           # Firebase Auth operations
│   │   ├── reportService.js         # Firestore CRUD
│   │   └── geminiService.js         # All AI operations
│   └── store/
│       ├── authStore.js             # Zustand auth state
│       └── appStore.js              # Zustand app state
```

---

## 🤖 AI Features (Gemini Integration)

### 1. Vision Analysis
```
User uploads image → Gemini analyzes → Returns:
{
  pollutionSource, confidenceScore, severity,
  estimatedAQIImpact, rootCause, healthRisk,
  recommendedAction, citizenRecommendation,
  officerRecommendation, priorityLevel, tags
}
```

### 2. AQI Prediction
24-hour forecasting with hourly PM2.5, PM10, trend analysis

### 3. Intervention Simulator
Officers select interventions → Gemini predicts:
- AQI reduction percentage
- Cost estimation
- Time to effect
- Before/after 24h charts

### 4. Root Cause Analysis
Deep analysis: primary causes, health risks, prevention measures

### 5. AI Chatbot
Context-aware responses about air quality, health, government schemes

---

## 🗄️ Database Schema (Firestore)

```
users/{uid}
  ├── name, email, role
  ├── ecoPoints, badge
  ├── reportsCount, resolvedCount
  └── area, notifications

reports/{id}
  ├── title, description
  ├── location: { lat, lng, address }
  ├── pollutionSource, severity, status
  ├── estimatedAQI, confidenceScore
  ├── aiSummary, rootCause
  ├── reporterId, reporterName
  ├── timestamp, imageUrl
  └── upvotes, tags, officerComment

alerts/{id}
  ├── title, message, level
  ├── area, timestamp
  └── read, type

predictions/{id}
  ├── location, currentAQI
  ├── predictions[] (hourly)
  └── trend, healthAdvisory
```

---

## 🔑 Environment Variables

```env
# Firebase
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Gemini AI
VITE_GEMINI_API_KEY=
```

---

## 🚢 Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Set environment variables
vercel env add VITE_FIREBASE_API_KEY
vercel env add VITE_GEMINI_API_KEY
# ... (all env vars)
```

Or use the Vercel dashboard → Import from GitHub → Set env vars → Deploy

---

## 📊 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 8, Tailwind CSS 4 |
| Animation | Framer Motion |
| Routing | React Router v7 |
| Maps | React Leaflet + OpenStreetMap |
| Charts | Recharts |
| State | Zustand (with persistence) |
| Auth | Firebase Authentication |
| Database | Firestore |
| Storage | Firebase Storage |
| AI | Google Gemini 1.5 Flash/Pro |
| Icons | React Icons (Remix Icons) |
| Deployment | Vercel |

---

## 🎮 User Roles

### Citizen
- Submit pollution reports with AI analysis
- View hyperlocal pollution map
- Track report status in real-time
- Receive smart health alerts
- Earn Eco Points and climb leaderboard

### Municipal Officer
- Dashboard with prioritized pending reports
- Filter reports by area, severity, source
- Run AI intervention simulations
- View analytics and trends
- Approve/close reports

### Admin
- Platform-wide user management
- Analytics overview
- AI usage logs

---

## 🏆 Gamification System

| Badge | Points | Description |
|-------|--------|-------------|
| 🌱 Eco Starter | 0 | Just getting started |
| 👁️ Air Watcher | 100 | Active observer |
| 🌿 Green Citizen | 250 | Regular contributor |
| ⚔️ Pollution Fighter | 400 | Consistent action |
| 🛡️ Eco Defender | 600 | Community champion |
| ⚡ Clean Warrior | 800 | Impact leader |
| 🦸 Green Hero | 1000 | Environmental hero |
| 👑 Air Guardian | 1500 | Legendary status |

---

## 🔮 Future Scope

- [ ] React Native mobile app
- [ ] WhatsApp Bot for report submission
- [ ] Integration with CPCB live AQI data
- [ ] IoT sensor network integration
- [ ] Multi-language support (Hindi, Tamil, etc.)
- [ ] Push notifications (FCM)
- [ ] Offline report caching (PWA)
- [ ] ML model for AQI prediction using historical data
- [ ] Municipal API for automated action dispatch

---

## 🏅 Why PuraVayu Wins Hackathons

1. **Real Problem**: Air pollution kills 1.6M Indians/year
2. **Complete AI Integration**: Vision, text, prediction, simulation
3. **Two-sided Platform**: Citizens + Officers = network effect
4. **Innovative Intervention Simulator**: No other app does this
5. **Production Quality**: Real auth, real DB, real deployment
6. **Beautiful UI**: Apple/Linear-inspired design system
7. **Gamification**: Makes environmental action addictive
8. **Scalable Architecture**: Modular, maintainable, extensible

---

## 📄 License

MIT License — Built for Bharat 🇮🇳

---

<div align="center">
  <strong>PuraVayu</strong> — Because every breath matters.
</div>
