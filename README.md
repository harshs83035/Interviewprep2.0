# 🎯 AI Interview Preparation Assistant
### MCA Final Year Project — Full Stack MERN + AI Application

---

## 📌 Project Overview

**InterviewPrep AI** is a full-stack web application that helps students and job seekers prepare for technical and HR interviews using AI. Built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) and integrated with **Google Gemini AI** (or OpenAI).

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 JWT Authentication | Register, Login, Profile Management |
| ✨ AI Question Generator | Role-specific questions by difficulty & category |
| 🎯 Mock Interview Chat | AI conducts a live interview session |
| 📊 Performance Evaluation | Score + skill breakdown after each session |
| 🗺️ Skill Gap Analysis | Compare your skills vs. target role requirements |
| 📈 Dashboard | Progress charts, streaks, history |
| 🌙 Dark Mode | Full dark/light theme toggle |
| 🛡️ Admin Panel | User management & platform analytics |

---

## 🛠️ Tech Stack

**Frontend:**
- React.js 18 + React Router v6
- Recharts (charts & radar graphs)
- Axios (HTTP client)
- Context API (state management)
- React Hot Toast (notifications)
- React Icons

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs (password hashing)
- MVC Architecture

**AI Integration:**
- Google Gemini API (`gemini-pro`) — **recommended (free tier available)**
- OpenAI API (`gpt-3.5-turbo`) — alternative

---

## 📁 Project Structure

```
interview-prep/
├── backend/
│   ├── controllers/       # Business logic
│   │   ├── authController.js
│   │   ├── interviewController.js
│   │   ├── questionController.js
│   │   ├── reportController.js
│   │   └── dashboardController.js
│   ├── models/            # MongoDB schemas
│   │   ├── User.js
│   │   ├── Interview.js
│   │   ├── Report.js
│   │   └── QuestionBank.js
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   ├── utils/
│   │   ├── aiService.js   # Gemini/OpenAI integration
│   │   └── generateToken.js
│   ├── seed.js            # Sample data
│   ├── server.js          # Entry point
│   └── .env.example
└── frontend/
    └── src/
        ├── pages/         # All page components
        ├── components/    # Layout, shared components
        ├── context/       # Auth context
        ├── services/      # API calls (axios)
        └── index.css      # Global styles + dark mode
```

---

## 🚀 Local Setup (Step by Step)

### Prerequisites
- Node.js v18+ installed
- MongoDB Atlas account (free) OR MongoDB locally
- Gemini API key (free at https://aistudio.google.com)

---

### Step 1 — Clone and Install

```bash
# Install all dependencies at once
npm run install-all
```

Or manually:
```bash
# Root
npm install

# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

---

### Step 2 — Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/interview_prep
JWT_SECRET=your_very_secret_key_here
JWT_EXPIRE=30d

# Recommended: Gemini (free)
GEMINI_API_KEY=your_gemini_api_key
AI_PROVIDER=gemini

# OR use OpenAI
# OPENAI_API_KEY=your_openai_key
# AI_PROVIDER=openai
```

**Get Gemini API key FREE:**
1. Go to https://aistudio.google.com
2. Click "Get API Key"
3. Create a new key
4. Copy and paste into `.env`

**MongoDB Atlas setup:**
1. Go to https://mongodb.com/atlas
2. Create free cluster
3. Create database user
4. Add IP to whitelist (0.0.0.0/0 for dev)
5. Copy connection string to `.env`

---

### Step 3 — Seed Database (Optional)

```bash
npm run seed
```

Creates demo users:
- **Admin:** admin@demo.com / admin123
- **Candidate:** harsh@demo.com / demo123

---

### Step 4 — Run Development Servers

```bash
# Run both frontend + backend together
npm run dev
```

Or separately:
```bash
# Terminal 1 — Backend (port 5000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend && npm start
```

Open **http://localhost:3000**

---

## 🌐 Deployment Guide

### Option A — Deploy on Render (Free, Recommended)

**Backend on Render:**
1. Push project to GitHub
2. Go to https://render.com → New Web Service
3. Connect your repo → select `backend` folder
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add Environment Variables (from your `.env`)
7. Deploy!

**Frontend on Netlify/Vercel:**
1. Go to https://vercel.com → New Project
2. Import your repo → set root to `frontend`
3. Build command: `npm run build`
4. Output dir: `build`
5. Add env variable: `REACT_APP_API_URL=https://your-backend.onrender.com/api`
6. Deploy!

---

### Option B — Deploy on Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

railway login
railway new
railway add
railway deploy
```

---

### Option C — Deploy Both on a VPS (DigitalOcean/AWS EC2)

```bash
# On your server
git clone your-repo
cd interview-prep
npm run install-all

# Build frontend
npm run build

# Serve with PM2
npm install -g pm2
cd backend
pm2 start server.js --name "interview-api"
pm2 save
```

Use Nginx to serve the React build and proxy `/api` to port 5000.

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |

### Questions
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/questions/generate | Generate AI questions |
| GET | /api/questions | Get question bank |

### Interviews
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/interviews/start | Start new interview |
| POST | /api/interviews/answer | Submit answer |
| POST | /api/interviews/chat | Mock chat message |
| POST | /api/interviews/complete | Complete + generate report |
| GET | /api/interviews | Get all my interviews |
| GET | /api/interviews/:id | Get single interview |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports | Get all my reports |
| GET | /api/reports/:interviewId | Get report by interview |
| POST | /api/reports/skill-gap | Skill gap analysis |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/dashboard | Candidate dashboard data |
| GET | /api/dashboard/admin | Admin analytics |

---

## 🗄️ Database Schema

### Users Collection
```json
{
  "_id": "ObjectId",
  "name": "String",
  "email": "String (unique)",
  "password": "String (bcrypt hashed)",
  "role": "candidate | admin",
  "education": "String",
  "experienceLevel": "fresher | junior | mid | senior",
  "targetJobRole": "String",
  "skills": ["String"],
  "interviewStreak": "Number",
  "lastInterviewDate": "Date"
}
```

### Interviews Collection
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref: User)",
  "jobRole": "String",
  "interviewType": "technical | hr | mixed",
  "difficulty": "beginner | intermediate | advanced",
  "questions": [
    {
      "question": "String",
      "category": "String",
      "userAnswer": "String",
      "aiFeedback": "String",
      "score": "Number (0-100)"
    }
  ],
  "status": "in_progress | completed",
  "overallScore": "Number",
  "duration": "Number (minutes)"
}
```

### Reports Collection
```json
{
  "_id": "ObjectId",
  "interviewId": "ObjectId",
  "userId": "ObjectId",
  "overallScore": "Number",
  "skillScores": {
    "technicalAccuracy": "Number",
    "communication": "Number",
    "completeness": "Number",
    "problemSolving": "Number",
    "confidence": "Number"
  },
  "strengths": ["String"],
  "weaknesses": ["String"],
  "improvements": ["String"],
  "missingSkills": ["String"],
  "recommendations": ["String"],
  "summary": "String"
}
```

---

## 👥 User Roles

### Candidate
- Register / Login
- Create and update profile
- Generate AI interview questions
- Take mock interviews (chat-based)
- View performance reports with score breakdown
- Track skill gaps and learning path
- View interview history

### Admin
- All candidate features
- View platform analytics dashboard
- Manage registered users
- Monitor system usage

---

## 🔑 Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| MONGO_URI | ✅ | MongoDB connection string |
| JWT_SECRET | ✅ | Secret key for JWT signing |
| JWT_EXPIRE | ✅ | Token expiry (e.g. 30d) |
| GEMINI_API_KEY | ✅* | Google Gemini API key |
| OPENAI_API_KEY | ✅* | OpenAI API key (alternative) |
| AI_PROVIDER | ✅ | `gemini` or `openai` |
| PORT | ❌ | Server port (default: 5000) |

*Use either Gemini or OpenAI, not both.

---

## 🧪 Test Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@demo.com | admin123 |
| Candidate | harsh@demo.com | demo123 |
| Candidate | priya@demo.com | demo123 |

---

## 📊 Project Info

| Item | Detail |
|---|---|
| Course | MCA (Master of Computer Applications) |
| Stack | MERN + Gemini AI |
| Database | MongoDB Atlas |
| Auth | JWT + bcryptjs |
| Charts | Recharts |
| Deployment | Render + Vercel |

---

## 🙏 Acknowledgements

- Google Gemini AI for intelligent question generation and evaluation
- MongoDB Atlas for cloud database
- React.js ecosystem for the frontend
- Recharts for beautiful data visualizations
