# TriageFlow — Issue & Sprint Triage Manager

**TriageFlow** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application built to help small engineering teams and solo developers log, prioritize, filter, and triage bugs, feature requests, and technical chores in one lightweight workspace.

## Problem Statement

Early-stage teams often track bugs and sprint tasks across scattered chat threads or heavy project-management tools that slow down quick triage. TriageFlow focuses on fast issue capture, clear severity/status workflows (`open` → `in_progress` → `resolved`), live summary metrics, and investigation notes stored directly with each issue.

---

## Features & Functionality

- **Triage Radar & Dashboard:** Live SVG/CSS radar plotting unresolved `critical` and `high` issues deterministically by ID, paired with a connected stats strip and the 5 oldest open issues with day-age markers (`<3d` cyan, `3–7d` amethyst, `>7d` red).
- **Full-Screen Triage Mode:** Keyboard-driven queue (`1–4` priority, `S` start work, `R` resolve, `N` add note, `←/→` navigate, `Esc` exit) with progress tracking.
- **Sprint Kanban Board:** Three-column board (`Open`, `In progress`, `Resolved`) with drag-and-drop status updates, optimistic UI with rollback on API failure, and inline status menus.
- **List View & Bulk Operations:** Priority-rail rows, `220ms` debounced search, status/priority/category/sort filters, multi-select checkboxes with bulk status/priority updates, and pagination.
- **Command Palette & Shortcuts:** `Ctrl/Cmd+K` palette to jump between views, trigger actions, or open issues; `?` modal for keyboard shortcuts.
- **Sprint Insights:** Full-dataset analytics (loads all pages) showing resolution rate, open-issue age distribution, and status/priority/category charts.
- **Productivity Extras:** 5-second undo-delete toast, `localStorage` saved filter views, Markdown sprint summary copy, and CSV export.
- **Issue Drawer & Triage Notes:** Slide-over detail drawer with inline status updates, edit modal (with removable tag chips up to 8 and character counters), and a vertical triage notes timeline.

---

## Technologies Used

| Layer | Technologies |
|---|---|
| Database | MongoDB, Mongoose v8 |
| Backend | Node.js, Express.js v4, CORS, dotenv |
| Frontend | React v19, Vite v6, CSS |
| Testing | Node.js built-in test runner, `node:test`, `node:assert/strict`, Fetch API |
| Deployment | Vercel, Render, MongoDB Atlas |
| AI Development Tool | CodeZero VS Code Extension, OpenRouter |

---

## Application Architecture

```text
Frigga/
├── package.json
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── seed.js
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── models/
│   │   │   └── Issue.js
│   │   ├── controllers/
│   │   │   └── issueController.js
│   │   ├── routes/
│   │   │   └── issueRoutes.js
│   │   └── middleware/
│   │       ├── validateObjectId.js
│   │       └── errorHandler.js
│   └── tests/
│       └── issues.test.js
└── client/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── issuesApi.js
        ├── utils/
        │   └── issueHelpers.js
        └── components/
            ├── AgeBadge.jsx
            ├── BoardView.jsx
            ├── CommandPalette.jsx
            ├── DashboardView.jsx
            ├── FilterBar.jsx
            ├── InsightsView.jsx
            ├── IssueCard.jsx
            ├── IssueDetailModal.jsx
            ├── IssueFormModal.jsx
            ├── ListView.jsx
            ├── ShortcutsModal.jsx
            ├── Sidebar.jsx
            ├── StatsBar.jsx
            ├── TopBar.jsx
            ├── TriageMode.jsx
            └── TriageRadar.jsx
```

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health and MongoDB connection check |
| GET | `/api/issues` | List issues with filtering, sorting, and pagination |
| GET | `/api/issues/stats` | Aggregated dashboard statistics |
| GET | `/api/issues/:id` | Retrieve a single issue |
| POST | `/api/issues` | Create a new issue |
| PATCH | `/api/issues/:id` | Update issue fields or status |
| DELETE | `/api/issues/:id` | Delete an issue |
| POST | `/api/issues/:id/comments` | Add a triage note |

---

## Setup & Installation

### Prerequisites

- Node.js v18 or later
- npm
- MongoDB running locally or a MongoDB Atlas connection

### 1. Clone the repository

```bash
git clone https://github.com/misty4040/TriAge_Flow.git
cd TriAge_Flow
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment variables

Create `server/.env` using the example file:

```bash
cp server/.env.example server/.env
```

Configure the following variables:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/triageflow
CLIENT_ORIGIN=http://localhost:5173
```

For MongoDB Atlas, replace the local MongoDB URI with your Atlas connection string.

### 4. Optional: Seed sample data

```bash
npm run seed
```

---

## Running the Application

Start the backend and frontend in separate terminals.

**Terminal 1 — Backend**

```bash
npm run server
```

**Terminal 2 — Frontend**

```bash
npm run client
```

Open the application at:

`http://localhost:5173`

### Running Tests & Production Build

Run the API integration tests:

```bash
npm test
```

Build the frontend for production:

```bash
npm run build
```

---

## Testing

The project uses Node.js's built-in test runner with API and MongoDB integration tests.

The existing test suite covers:

- Database health check.
- Issue creation and tag normalization.
- Invalid payload validation.
- Status filtering and priority sorting.
- Keyword search.
- Dashboard statistics aggregation.
- Issue status updates.
- Malformed MongoDB ObjectId handling.
- Triage note creation.
- Issue deletion and not-found handling.

**Latest verified test result:** 8 tests passed, 0 failed.

---

## Known Limitations

- **No Authentication / Multi-User Roles:** Issues and triage notes use free-text assignee and author fields without login or role-based access control.
- **Regex Search:** Keyword search uses case-insensitive regular expressions rather than a weighted full-text search index.
- **Local MongoDB Dependency for Tests:** Integration tests connect to `mongodb://127.0.0.1:27017/triageflow_test` by default. This can be configured using `TEST_MONGODB_URI`.
- **Scalability:** For larger datasets, database indexing and a dedicated search solution could further improve performance.

---

## Screenshots / Demonstration

### 1. Dashboard & Triage Radar

![Dashboard and Triage Radar](docs/screenshots/dashboard.png)

### 2. Sprint Kanban Board

![Sprint Kanban Board](docs/screenshots/board.png)

### 3. Full-Screen Triage Mode

![Full-Screen Triage Mode](docs/screenshots/triage-mode.png)

### 4. Sprint Insights

![Sprint Insights](docs/screenshots/insights.png)

### 5. Issue Drawer & Triage Notes

![Issue Drawer and Triage Notes](docs/screenshots/issue-details.png)

### 6. Automated Tests

![Tests Passing](docs/screenshots/tests-passing.png)

---

## AI Development Experience — CodeZero VS Code Extension

During the development of TriageFlow, the CodeZero VS Code Extension was used through OpenRouter to analyze existing code, review implementation decisions, and identify testing gaps.

### Task 1 — Backend Controller Analysis

- **How CodeZero helped:** Analyzed the `getIssues` controller and explained regex escaping, search filters, priority sorting, MongoDB aggregation, and pagination.
- **Independently verified:** Compared the explanation with the actual implementation in `issueController.js`.
- **Outcome:** Improved understanding of backend filtering, sorting, and query execution.

### Task 2 — Issue Form Enhancement Review

- **How CodeZero helped:** Reviewed `IssueFormModal.jsx` and proposed a minimal implementation plan for a live description character counter.
- **Independently verified:** Checked the existing React state, `maxLength={2000}` restriction, and description validation.
- **Outcome:** Identified a minimal approach to adding character-count feedback without changing existing form submission logic.

### Task 3 — API Test Coverage Analysis

- **How CodeZero helped:** Reviewed `issues.test.js` and identified existing test coverage and missing edge cases.
- **Independently verified:** Compared the suggested test cases with the existing test suite.
- **Outcome:** Identified gaps involving pagination, chronological sorting, category filtering, single-issue retrieval, and error handling.

### Task 4 — Frontend–Backend Integration Review

- **How CodeZero helped:** Analyzed potential integration risks across issue creation, editing, filtering, pagination, and comments.
- **Independently verified:** Reviewed the suggested scenarios against the frontend and backend implementation.
- **Outcome:** Identified practical manual verification scenarios for important application workflows.

**Reflection:** CodeZero was used as a development assistant. Its explanations and recommendations were reviewed against the actual project implementation rather than accepted without verification.

---

## Live Demo

- **Frontend:** https://triageflow-wine.vercel.app/
- **Backend:** https://triageflow-api-u69d.onrender.com/
- **Health Check:** https://triageflow-api-u69d.onrender.com/api/health

## GitHub Repository

https://github.com/misty4040/TriAge_Flow

---

**Developed as a MERN Stack Project — TriageFlow**