# TriageFlow — Issue & Sprint Triage Manager

**TriageFlow** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application built to help small engineering teams and solo developers log, prioritize, filter, and triage bugs, feature requests, and technical chores in one lightweight workspace.

---

## Problem Statement

Early-stage teams often track bugs and sprint tasks across scattered chat threads or heavy project-management tools that slow down quick triage. TriageFlow focuses on fast issue capture, clear severity/status workflows (`open` → `in_progress` → `resolved`), live summary metrics, and investigation notes stored directly with each issue.

---

## Features & Functionality

- **Live Summary Dashboard**: Aggregated MongoDB metrics (`Total`, `Open`, `In Progress`, `Resolved`, and `Critical Active`) with one-click status filtering.
- **Create & Edit Issues**: Modal form with client-side and Mongoose schema validation (`title`, `description`, `priority`, `category`, `status`, `assignee`, and normalized `tags`).
- **Search, Filter & Sort**: Filter by `status`, `priority`, `category`, keyword search (`title`, `description`, `assignee`, `tags`), and sort by `newest`, `oldest`, or `priority` (using a MongoDB aggregation pipeline).
- **Workflow Transitions**: One-click status progression (`Start Work`, `Mark Resolved`, `Reopen`) from issue cards or the detail modal.
- **Triage Notes**: View and append investigation comments (`author` + `body`) stored as validated Mongoose subdocuments.
- **Error Handling & Feedback**: Centralized Express error middleware (`ValidationError`, `CastError`, malformed JSON, 404s) and inline UI alerts + toast notifications.

---

## Technologies Used

- **Database**: MongoDB + Mongoose ODM (`v8`)
- **Backend**: Node.js, Express.js (`v4`), CORS, dotenv
- **Frontend**: React (`v19`), Vite (`v6`), modern CSS
- **Testing**: Node.js built-in test runner (`node:test`) + `node:assert/strict` + `fetch`

---

## Application Architecture

```text
Frigga/
├── package.json                 # Root workspace scripts
├── README.md
├── server/
│   ├── .env.example             # Environment variable template
│   ├── package.json
│   ├── src/
│   │   ├── app.js               # Express app factory (middleware + routes)
│   │   ├── server.js            # HTTP server entry point + graceful shutdown
│   │   ├── seed.js              # Sample issue seeder
│   │   ├── config/
│   │   │   └── db.js            # Mongoose connection helper
│   │   ├── models/
│   │   │   └── Issue.js         # Issue & Comment schemas, indexes, validation
│   │   ├── controllers/
│   │   │   └── issueController.js
│   │   ├── routes/
│   │   │   └── issueRoutes.js
│   │   └── middleware/
│   │       ├── validateObjectId.js
│   │       └── errorHandler.js
│   └── tests/
│       └── issues.test.js       # End-to-end API + MongoDB integration tests
└── client/
    ├── index.html
    ├── vite.config.js           # Dev proxy (/api -> http://localhost:5001)
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── issuesApi.js     # Fetch wrapper for /api/issues
        └── components/
            ├── StatsBar.jsx
            ├── FilterBar.jsx
            ├── IssueCard.jsx
            ├── IssueFormModal.jsx
            └── IssueDetailModal.jsx
```

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health & MongoDB connection check |
| `GET` | `/api/issues` | List issues (`status`, `priority`, `category`, `q`, `sort`, `page`, `limit`) |
| `GET` | `/api/issues/stats` | Aggregated counts by status & open critical issues |
| `GET` | `/api/issues/:id` | Get a single issue by ID |
| `POST` | `/api/issues` | Create a new issue |
| `PATCH` | `/api/issues/:id` | Update issue fields/status |
| `DELETE` | `/api/issues/:id` | Delete an issue |
| `POST` | `/api/issues/:id/comments` | Add a triage note to an issue |

---

## Setup & Installation

### Prerequisites

- **Node.js** (v18+ recommended; tested on v25.8.2)
- **MongoDB** running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and update values if needed:

```bash
cp server/.env.example server/.env
```

Default `server/.env`:
```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/triageflow
CLIENT_ORIGIN=http://localhost:5173
```

### 3. (Optional) Seed Sample Data

```bash
npm run seed
```

---

## Running the Application

Start the backend API server and the React dev server in two terminals:

```bash
# Terminal 1 — Express API (http://localhost:5001)
npm run server

# Terminal 2 — React + Vite UI (http://localhost:5173)
npm run client
```

### Running Tests & Production Build

```bash
# Run API + MongoDB integration tests
npm test

# Build React production bundle
npm run build
```

---

## Known Limitations

- **No Authentication / Multi-User Roles**: Issues and triage notes use a free-text `assignee` / `author` field without user login or RBAC.
- **Regex Search**: Keyword search uses case-insensitive regex rather than a full-text weighted search index, which is fast for small-to-medium datasets but would benefit from MongoDB Atlas Search or `$text` scoring at large scale.
- **Local MongoDB Dependency**: Integration tests connect to `mongodb://127.0.0.1:27017/triageflow_test` (configurable via `TEST_MONGODB_URI`).

---

## Screenshots / Demonstration

### 1. Main Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### 2. Create / Log Issue
![Create Issue](docs/screenshots/create-issue.png)

### 3. Issue Details & Triage Notes
![Issue Details](docs/screenshots/issue-details.png)

### 4. Search & Filter
![Filtered View](docs/screenshots/filtered-view.png)

### 5. Automated Tests
![Tests Passing](docs/screenshots/tests-passing.png)

---

## AI Development Experience (Code0 VS Code Extension)

> **Note before submission**: Document 3–5 specific tasks where you used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) in VS Code, what Code0 assisted with, what you independently verified, and the final outcome.

1. **Task 1 — [e.g., Schema & Validation Design]**:
   - **How Code0 helped**: ...
   - **Independently verified**: ...
   - **Outcome**: ...
2. **Task 2 — [e.g., API Error Handling & ObjectId Middleware]**:
   - **How Code0 helped**: ...
   - **Independently verified**: ...
   - **Outcome**: ...
3. **Task 3 — [e.g., React Modal & State Synchronization]**:
   - **How Code0 helped**: ...
   - **Independently verified**: ...
   - **Outcome**: ...
4. **Task 4 — [e.g., Integration Testing & Edge Cases]**:
   - **How Code0 helped**: ...
   - **Independently verified**: ...
   - **Outcome**: ...


## Live Demo

- Frontend: https://triageflow-wine.vercel.app/
- Backend: https://triageflow-api-u69d.onrender.com/
- Health Check: https://triageflow-api-u69d.onrender.com/api/health