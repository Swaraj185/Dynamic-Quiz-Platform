# OA Simulator – AI-Powered Online Assessment

Full-stack app for practice placement-style MCQs. Users pick a topic and difficulty; the backend uses an LLM to generate 10 random questions and, after submission, returns a score and AI performance analysis.

## Stack

- **Frontend:** React (Vite)
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **AI:** OpenAI API (GPT-4o-mini)

## Setup

### 1. MongoDB

Have MongoDB running locally (e.g. `mongodb://localhost:27017`) or use Atlas and set `MONGODB_URI` in backend `.env`.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET, OPENAI_API_KEY
npm install
npm run dev
```

Server runs at `http://localhost:5000`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` and proxies `/api` to the backend.

## Environment (backend)

| Variable         | Description                    |
|------------------|--------------------------------|
| `PORT`           | Server port (default 5000)     |
| `MONGODB_URI`    | MongoDB connection string     |
| `JWT_SECRET`     | Secret for JWT signing        |
| `OPENAI_API_KEY` | OpenAI API key (do not expose) |
| `LLM_PROVIDER`   | `openai` (default) or `gemini` |
| `GOOGLE_API_KEY` | Required when `LLM_PROVIDER=gemini` |

## Features

- **Auth:** Register, login, JWT, protected routes
- **Topics:** DSA, DBMS, OS, Computer Networks, Backend, React
- **Difficulty:** Easy / Medium / Hard
- **Test:** 10 AI-generated MCQs, 15-min timer, submit and score
- **Analysis:** AI feedback (weak areas, suggestions, recommended topics)
- **History:** List past tests and open result + review

## API (high level)

- `POST /api/auth/register` – register
- `POST /api/auth/login` – login
- `GET /api/auth/me` – current user (Bearer token)
- `POST /api/test/start` – start test (body: `topic`, `difficulty`)
- `POST /api/test/submit` – submit answers (body: `sessionId`, `userAnswers`)
- `GET /api/test/history` – list sessions
- `GET /api/test/session/:id` – one session (for result/review)

API key is only used on the backend; the frontend never sees it.
