<div align="center">

<!-- Animated Editorial Header -->
<img src="https://readme-typing-svg.demolab.com?font=Georgia&weight=700&size=34&duration=3000&pause=1200&color=C2410C&center=true&vCenter=true&width=640&lines=Viva+Mind+%E2%80%94+Editorial+Career+Studio;Sharp+Resumes.+Composed+Interviews." alt="Viva Mind" />

<p align="center">
  <strong>An editorial-grade Resume Review, ATS Diagnostics & AI Interview Practice Studio</strong><br/>
  Built with React 19, Vite, Framer Motion, Express, MongoDB Atlas, Groq &amp; Google Gemini.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Viva%20Mind-Warm%20Editorial%20UI-C2410C?style=for-the-badge&logo=readthedocs&logoColor=FAF9F6" alt="Viva Mind" />
  <img src="https://img.shields.io/badge/React-19-1C1917?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Node.js-Express-15803D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-15803D?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/AI-Groq%20%2B%20Gemini-B45309?style=for-the-badge&logo=openai&logoColor=white" alt="Groq and Gemini" />
</p>

</div>

---

## ✨ Features

### 📄 Resume Review & ATS Studio
- **📥 Dual Input Modes** — Drag-and-drop PDF upload (up to 5MB, parsed via `pdf-parse`) or paste raw resume text, with optional **Target Role** tailoring.
- **🎯 Hybrid ATS Scoring Engine** — Deterministic analysis across **Sections (0–25)**, **Quantified Metrics (0–25)**, **Action Verbs (0–20)**, **Formatting & Contact Info (0–15)**, and **Keyword Match (0–15)** blended with AI evaluation.
- **🔍 Job Description (JD) Match & Keyword Gap** — Paste a JD to compute **Match %**, **Matched Keywords**, **Missing Keywords**, gap summary, and tailored bullet suggestions (persisted in MongoDB).
- **✍️ Inline Bullet-Point Rewriter** — Converts weak bullets into 3 quantified STAR/XYZ variations (`Impact-First`, `Metrics-Driven`, `Leadership`) with one-click copy.
- **✉️ Interactive Cover Letter Generator** — One-click tailored cover letter from your resume + JD, editable inline with copy and print support.
- **🔗 Shareable Read-Only Critique Link** — Generates a cryptographic `/shared/:token` URL for mentors or peers (exposes only safe critique fields, never `userId` or `rawText`).
- **🖨️ Printable Editorial PDF Report** — Clean `@media print` dossier export.

### 🎙️ Interview Practice Studio
- **⚡ 15-Question Adaptive Sessions** — Generates 5 Easy, 5 Medium, and 5 Hard questions for popular tracks or custom job roles.
- **🧠 Resume-Aware Interviews** — Ground questions in any saved resume from your Archive to probe your actual projects and tech stack.
- **🎤 Voice Answer Mode (Groq Whisper) & 2:00 Timer** — Record spoken answers and transcribe them via `whisper-large-v3-turbo`, paired with a toggleable 2-minute countdown timer.
- **📝 Instant AI Grading & Safe Markdown** — Scores answers (`1–10`) with constructive feedback and expandable model answers rendered cleanly (headings, bold, lists, code blocks).
- **🔁 Follow-Up Probing Questions** — Automatically offers a *"Try a follow-up question"* prompt when an answer scores below `7/10`.
- **💾 Auto-Save & Resume Partial Sessions** — Saves active sessions to `localStorage` and supports resuming incomplete interviews from Archive (`?resumeAttempt=<id>`).

### 📊 Archive, Analytics & Experience
- **📈 Progress Trend Chart** — Animated SVG line chart tracking Resume and Interview score progression over time.
- **⚖️ Side-by-Side Resume Version Diff** — Compare any two saved reviews (`v1` vs `v2`) for score/ATS deltas, resolved weaknesses, new strengths, and newly matched JD keywords.
- **🚀 Fast Single-Call Archive** — Compound MongoDB indexes (`{ userId: 1, createdAt: -1 }`), lightweight list projections, and on-demand detail caching.
- **🎨 Warm Editorial & Paper Theme** — `#FAF9F6` alabaster paper, `#FFFFFF` hairline cards, `#C2410C` burnt terracotta accents, `Newsreader` + `Inter` + `JetBrains Mono` typography, and high-contrast Charcoal Dark Mode.
- **⚡ Code-Split Performance** — Route-level `React.lazy()` + `Suspense` splitting and SSE streaming AI responses.

---

## 🛡️ Security & Reliability

| Layer | Protection |
|-------|------------|
| **Headers & CORS** | `helmet()` security headers + origin-restricted CORS (`localhost:5173` / `CLIENT_URL`) |
| **Rate Limiting** | Tiered `express-rate-limit` (`authLimiter` 20/15m, `aiLimiter` 30/15m, `apiLimiter` 200/15m) |
| **Input & NoSQL Guard** | Recursive sanitizer stripping `$` and `.` keys from `body`, `query`, and `params`; `ObjectId` validation |
| **Auth & Ownership** | `bcrypt` password hashing, JWT tokens, and strict `userId` ownership checks on all endpoints |
| **AI Fallback** | Primary **Groq** (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`) with automatic **Gemini** (`gemini-2.5-flash`, `gemini-2.0-flash`) fallback |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion, Lucide Icons, React Router v7 |
| **Backend** | Node.js, Express, Multer, `pdf-parse`, `helmet`, `express-rate-limit` |
| **Database** | MongoDB Atlas (Mongoose) |
| **AI & Speech** | Groq SDK (LLM + `whisper-large-v3-turbo`), Google Generative AI (Gemini fallback) |

---

## 🚀 Getting Started

### 1. Configure Environment Variables

Create `server/.env` (see `server/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb+srv://your-connection-string/ai-resume-assistant
GROQ_API_KEY=your-groq-api-key
GEMINI_API_KEY=your-gemini-api-key
JWT_SECRET=your-cryptographic-jwt-secret
NODE_ENV=development
```

### 2. Install & Run

```powershell
# Terminal 1 — Backend
cd server
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Create a new account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/profile` | Get authenticated user profile |
| `POST` | `/api/resume/upload` | Upload and parse PDF resume |
| `POST` | `/api/resume/analyze` | Hybrid ATS + AI resume & JD analysis |
| `POST` | `/api/resume/analyze-stream` | SSE streaming resume analysis |
| `POST` | `/api/resume/rewrite-bullet` | Rewrite a resume bullet into 3 quantified options |
| `POST` | `/api/resume/cover-letter` | Generate a tailored cover letter |
| `POST` | `/api/resume/:id/share` | Generate a read-only share token |
| `GET` | `/api/resume/shared/:token` | Public read-only critique view |
| `POST` | `/api/interview/generate-questions` | Generate 15 role/resume-grounded questions |
| `POST` | `/api/interview/evaluate-answer` | Grade an interview answer |
| `POST` | `/api/interview/evaluate-stream` | SSE streaming answer evaluation |
| `POST` | `/api/interview/follow-up` | Generate a probing follow-up question |
| `POST` | `/api/interview/transcribe` | Transcribe voice answer via Groq Whisper |
| `GET` | `/api/history/summary` | Lightweight combined archive list |
| `GET` | `/api/history/resumes/:id` | Full resume critique details |
| `GET` | `/api/history/interviews/:id` | Full interview transcript |
| `DELETE` | `/api/history/resumes/:id` | Delete a resume review |
| `DELETE` | `/api/history/interviews/:id` | Delete an interview attempt |

---

<div align="center">
  <sub>Crafted for clarity and focus — <strong>Viva Mind</strong></sub>
</div>
