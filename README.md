# UXMate – Human Computer Interaction Lab

**Tagline:** Design Better. Interact Smarter.

UXMate is a full-stack Human-Computer Interaction (HCI) research, usability testing, System Usability Scale (SUS), accessibility auditing, and analytics laboratory built as a Computer Engineering academic project.

---

## 1. Key Modules

1. **Landing Page** — Hero, HCI introduction, core capabilities, 4-step workflow, project information, light/dark mode.
2. **Authentication & RBAC** — Registration, login, scrypt/bcrypt password hashing, signed Bearer tokens, user profile, first-run Administrator claim.
3. **User Dashboard** — Real-time SQLite KPIs, Usability Score Overview, Satisfaction Distribution, Test Activity Over Time, Accessibility Results.
4. **HCI Learning Center** — 10 HCI concepts with interactive Fitts's Law, Hick's Law, Gestalt Proximity, and Nielsen Heuristic demos.
5. **Usability Testing Lab** — 5 timed interactive tasks (Navigation, Button Usability, Form Validation, Product Search, Feedback/Undo) with live error counting.
6. **Usability Evaluation System** — 8-category 1–5 project-defined rubric `(Sum / 40) × 100` with classification & improvement suggestions.
7. **SUS Questionnaire** — Standard 10-item Brooke (1996) System Usability Scale `(odd: Score - 1, even: 5 - Score) × 2.5`.
8. **Accessibility Checker** — 8-point DOM & custom HTML inspector with WCAG contrast ratio calculator.
9. **Evaluate UXMate** — Guided 8-step multi-participant protocol to empirically test UXMate itself.
10. **Feedback Management & Admin Panel** — Issue reporting, filtering, status workflow (`open` / `in_review` / `resolved`), moderation, and user analytics.
11. **Reports & Analytics** — SQLite-backed charts with one-click **CSV** and **PDF** report exports.

---

## 2. Running Locally

### Option A: Unified Full-Stack Node/Express + SQLite + Vite (Live Runtime)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. SQLite data is stored in `uxmate.db`.

### Option B: Python FastAPI + SQLAlchemy Backend (Academic Deliverable)

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd backend
uvicorn main:app --reload --port 8000
```

Interactive OpenAPI docs will be available at `http://localhost:8000/docs`.

---

## 3. REST API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Register a participant or researcher |
| `POST` | `/api/login` | Authenticate user and issue Bearer token |
| `GET` | `/api/profile` | Fetch authenticated user profile & stats |
| `POST` | `/api/admin/claim` | First-run administrator claim / passcode elevation |
| `POST` / `GET` | `/api/tests` | Record and list usability lab task sessions |
| `GET` | `/api/tests/{id}` | Retrieve a single usability test record |
| `POST` / `GET` | `/api/evaluations` | Submit and list 8-category usability evaluations |
| `GET` | `/api/evaluations/summary` | Aggregate category averages |
| `POST` / `GET` | `/api/sus` / `/api/sus/results` | Compute and list Brooke SUS scores |
| `POST` / `GET` | `/api/accessibility` | Store and list 8-point accessibility audits |
| `POST` / `GET` | `/api/feedback` | Submit and view participant feedback |
| `PATCH` / `DELETE` | `/api/feedback/{id}` | Admin moderation (status & deletion) |
| `GET` | `/api/analytics/dashboard` | Live dashboard KPIs and chart series |
| `GET` | `/api/analytics/reports` | Aggregated evaluation report metrics |

---

## 4. Testing Checklist

- Register a participant account and verify password strength validation.
- Claim first-run Administrator access on `/login` (`First-Run Admin Setup`) and verify `/admin` RBAC protection.
- Complete all 5 tasks in `/lab` and verify timer, error counter, and SQLite persistence.
- Submit an 8-category evaluation (`/evaluate`) and verify exact percentage calculation.
- Submit all 10 SUS items (`/sus`) and verify odd/even adjustment math (`× 2.5`).
- Run Live DOM and Flawed HTML audits in `/accessibility`.
- Complete a full multi-step session in `/evaluate-uxmate`.
- Export both CSV and PDF reports from `/reports`.
