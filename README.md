# InterviewMentor AI

Practice job interviews with a lifelike AI avatar that speaks, listens, and evaluates your answers in real time.

---

## Overview

InterviewMentor AI is a full-stack web platform where users practice mock job interviews with an AI avatar. The avatar asks role-specific questions using TTS + Anam lip-sync, the user answers by voice, and Google Gemini evaluates every answer giving a score and feedback.

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, Zustand, Recharts, Framer Motion |
| Backend | Node.js, Express.js, JWT, bcryptjs, Mongoose |
| AI | Google Gemini API, Anam.ai SDK, Web Speech API, ElevenLabs TTS |
| Database | MongoDB Atlas |
| Payments | Razorpay |
| Storage | Cloudinary |
| Email | Resend |
| Deploy | Vercel (Frontend) + Render (Backend) |

---

## Features

- 🤖 **AI Avatar Interview** — Anam.ai avatar lip-syncs to TTS voice and asks questions
- 🎙️ **Voice Recognition** — Web Speech API captures and transcribes user answers
- 📊 **Real-time Scoring** — Gemini AI scores every answer 0–100 with feedback
- 🧠 **Multiple Roles** — Frontend, Backend, Full Stack, System Design, HR
- 📈 **Progress Dashboard** — Score trends, session history, weak area insights
- 💳 **Subscription Plans** — Free (3 sessions/month) + Premium (unlimited)

---

## Project Structure

```
InterviewMentor-Ai/
├── frontend/                  # Next.js 16 App Router
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx           # Landing page
│   │   └── globals.css
│   ├── components/
│   │   ├── landing/           # 11 landing page sections
│   │   └── ui/                # shadcn/ui components
│   ├── .env.local.example
│   └── package.json
│
├── backend/                   # Node.js + Express
│   ├── config/                # DB connection, constants
│   ├── models/                # User, Session, Token, Subscription
│   ├── routes/                # auth, interview, sessions, user, payment
│   ├── middleware/            # JWT auth, plan guard, error handler
│   ├── services/              # geminiService
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── InterviewMentorAI-Blueprint.html   # Full project blueprint
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- Google Gemini API key

### 1. Clone the repo

```bash
git clone https://github.com/BaljeetGunghas/InterviewMentor-Ai.git
cd InterviewMentor-Ai
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your keys in .env
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Fill in your keys in .env.local
npm run dev
```

Frontend runs on `http://localhost:3000`

---

## Environment Variables

### Backend — `backend/.env`

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `GEMINI_API_KEY` | Google Gemini API key |
| `ANAM_API_KEY` | Anam.ai API key |
| `ELEVENLABS_API_KEY` | ElevenLabs TTS key |
| `RAZORPAY_KEY_ID` | Razorpay key ID |
| `RAZORPAY_SECRET` | Razorpay secret |
| `CLOUDINARY_*` | Cloudinary credentials |
| `RESEND_API_KEY` | Resend email API key |

### Frontend — `frontend/.env.local`

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL (`http://localhost:5000`) |
| `NEXT_PUBLIC_RAZORPAY_KEY` | Razorpay public key |

---

## API Endpoints

| Group | Method | Endpoint | Auth |
|-------|--------|----------|------|
| Auth | POST | `/api/auth/signup` | Public |
| Auth | POST | `/api/auth/login` | Public |
| Auth | GET | `/api/auth/me` | JWT |
| Interview | POST | `/api/interview/start` | JWT |
| Interview | POST | `/api/interview/answer` | JWT |
| Interview | POST | `/api/interview/end` | JWT |
| Interview | GET | `/api/interview/anam-token` | JWT |
| Sessions | GET | `/api/sessions` | JWT |
| Sessions | GET | `/api/sessions/:id` | JWT |
| Sessions | GET | `/api/sessions/stats` | JWT |
| User | PUT | `/api/user/profile` | JWT |
| User | PUT | `/api/user/password` | JWT |
| Payment | POST | `/api/payment/create-order` | JWT |
| Payment | POST | `/api/payment/verify` | JWT |

---

## Plans

| Feature | Free | Premium |
|---------|------|---------|
| Sessions per month | 3 | Unlimited |
| AI feedback | Basic | Full |
| PDF report | ❌ | ✅ |
| Hard difficulty | ❌ | ✅ |
| Price | ₹0 | ₹299/month |

---

## Build Timeline

| Week | Focus |
|------|-------|
| 1 | Setup, MongoDB models, Auth API + UI |
| 2 | Anam avatar, TTS, STT, Interview room layout |
| 3 | Gemini service, Interview API, session writes |
| 4 | Dashboard, charts, session review, profile |
| 5 | Razorpay, plan guards, pricing page |
| 6 | Landing page, email, PDF report, deploy |

---

## License

MIT
