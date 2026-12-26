# TriageFlow — Issue & Sprint Triage Manager

**TriageFlow** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application built to help small engineering teams and solo developers log, prioritize, filter, and triage bugs, feature requests, and technical chores in one lightweight workspace.

## Problem Statement

Early-stage teams often track bugs and sprint tasks across scattered chat threads or heavy project-management tools that slow down quick triage. TriageFlow focuses on fast issue capture, clear severity/status workflows (`open` → `in_progress` → `resolved`), live summary metrics, and investigation notes stored directly with each issue.

---

## Features & Functionality

- **Live Summary Dashboard:** Aggregated MongoDB metrics (`Total`, `Open`, `In Progress`, `Resolved`, and `Critical Active`) with one-click status filtering.
- **Create & Edit Issues:** Modal form with client-side and Mongoose schema validation for title, description, priority, category, status, assignee, and normalized tags.
- **Search, Filter & Sort:** Filter by status, priority, category, and keyword search across title, description, assignee, and tags. Sort by newest, oldest, or priority.
- **Workflow Transitions:** One-click status progression (`Start Work`, `Mark Resolved`, `Reopen`) from issue cards or the detail modal.
- **Triage Notes:** View and append investigation comments stored as validated Mongoose subdocuments.
- **Error Handling & Feedback:** Centralized Express error middleware and inline UI alerts with toast notifications.
- **Pagination:** API supports page-based issue retrieval with configurable limits.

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
        └── components/
            ├── StatsBar.jsx
            ├── FilterBar.jsx
            ├── IssueCard.jsx
            ├── IssueFormModal.jsx
            └── IssueDetailModal.jsx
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

## AI Development Experience — CodeZero VS Code Extension

During the development of TriageFlow, the CodeZero VS Code Extension was used through OpenRouter to analyze existing code, review implementation decisions, and identify testing gaps.

### Task 1 — Backend Controller Analysis

- **How CodeZero helped:** Analyzed the `getIssues` controller and explained regex escaping, search filters, priority sorting, MongoDB aggregation, and pagination.
- **Independently verified:**