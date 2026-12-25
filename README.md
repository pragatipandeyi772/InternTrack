# InternTrack — Internship Application Tracker

InternTrack is a MERN-stack application that helps students organize internship applications, track progress, and view a simple status dashboard.

## Features
- Create, view, update, and delete internship applications (CRUD).
- Track Applied, Shortlisted, Interview, Selected, and Rejected statuses.
- Search by company, role, or location and filter by status.
- Dashboard counts for total applications, interviews, shortlisted, and selected.
- Form validation, API error messages, and responsive layout.

## Technology
- MongoDB with Mongoose
- Express.js and Node.js
- React.js with Vite
- Native Fetch API and CSS

## Architecture
`React UI -> HTTP/JSON -> Express REST API -> Mongoose -> MongoDB`

### API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/applications` | List/search/filter applications |
| GET | `/api/applications/stats` | Dashboard counts |
| GET | `/api/applications/:id` | Get one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

## Requirements
- Node.js LTS and npm
- MongoDB Atlas database or local MongoDB
- VS Code (recommended)

## Setup and run

### 1. Clone the repository
```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd InternTrack
```

### 2. Configure the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and set:
- `MONGODB_URI`: your MongoDB connection string
- `PORT`: optional; defaults to `5000`
- `CLIENT_URL`: frontend origin; defaults to `http://localhost:5173`

Start the API:
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

### 3. Configure and run the frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env` if your API is not at the default URL. Then run:
```bash
npm run dev
```
Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## Testing checklist
- [ ] Health endpoint returns a successful response.
- [ ] Create an application with valid company, role, and date.
- [ ] Confirm the record appears after refreshing the page.
- [ ] Edit the role or status and verify the change.
- [ ] Search by company or role; filter by status.
- [ ] Delete a test application and confirm it disappears.
- [ ] Submit missing required fields and verify validation.
- [ ] Try an invalid job URL and verify validation.
- [ ] Stop the backend and verify the frontend shows a useful connection error.

Backend test command: `cd backend && npm test`. Add automated API/database tests before production use.

## Screenshots / demo
Add your own screenshots after running the app:
- `docs/dashboard.png`
- `docs/add-application.png`

Do not claim screenshots or a live demo until you have captured and published them.

## AI development experience — Code0
The assessment requires real use of the Code0 VS Code extension. Complete and document 3–5 actual activities here. For each, record:
1. Task and exact prompt given to Code0.
2. What Code0 suggested or changed.
3. What you independently checked (files, API response, browser workflow, or database record).
4. Outcome and any correction you made.

Suggested activities (perform these before writing them as completed):
- Ask Code0 to explain the frontend/backend architecture.
- Ask it to review the application API validation and error handling.
- Ask it to inspect the MongoDB schema and suggest edge cases.
- Ask it to help debug a real issue you encounter, then verify the fix.
- Ask it to suggest a test checklist and execute the checks yourself.

## Known limitations
- No user accounts or authentication; this is a single-workspace demo and should not be exposed with private data.
- No pagination or automatic reminders.
- The application needs a reachable MongoDB instance.
- Automated end-to-end tests and deployment are not included in this starter.
- Add production security controls (rate limiting, stricter CORS, authentication, and secrets management) before public production use.

## Security
Never commit `.env` files, MongoDB credentials, API keys, or personal application data. Use `.env.example` with placeholders only.
