# EduSpark — E-learning system

A full-stack e-learning platform: vanilla HTML/CSS/JS frontend, Node.js/Express REST API backend, MySQL database. Tested end-to-end and confirmed working (login, registration, course browsing, enrollment, lesson progress, quizzes, instructor course/lesson management, admin user management, role-based access control).

## Folder structure

```
elearning-system/
├── backend/
│   ├── server.js              Express app entry point (also serves the frontend)
│   ├── package.json
│   ├── .env.example           Copy to .env and fill in your DB credentials
│   ├── config/db.js           MySQL connection pool
│   ├── middleware/auth.js     JWT auth + role-check middleware
│   ├── routes/                auth, courses, lessons, enrollments, progress, quizzes, users
│   └── database/
│       ├── schema.sql         Creates the elearning database and all tables
│       └── seed.sql           Demo users, courses, lessons, and a quiz
└── frontend/
    ├── index.html              Course catalog (landing page)
    ├── login.html / register.html
    ├── course.html             Course detail: lessons, progress, quiz
    ├── dashboard-student.html  Enrolled courses + progress bars
    ├── dashboard-instructor.html  Create/delete courses
    ├── course-edit.html        Add/delete lessons for a course
    ├── dashboard-admin.html    User list, role changes, platform stats
    ├── css/style.css
    └── js/api.js               Shared fetch wrapper + navbar renderer
```

## Setup

1. **Install MySQL** if you don't have it, then create the database:
   ```bash
   mysql -u root -p < backend/database/schema.sql
   mysql -u root -p < backend/database/seed.sql
   ```

2. **Configure environment variables**:
   ```bash
   cd backend
   cp .env.example .env
   # edit .env: set DB_PASSWORD to your MySQL root password, and change JWT_SECRET
   ```

3. **Install dependencies and start the server**:
   ```bash
   npm install
   npm start
   ```
   The server serves both the API (`/api/...`) and the frontend static files from the same port.

4. **Open the app**: go to `http://localhost:3000` in your browser.

## Demo accounts (from seed.sql)

| Role       | Email                  | Password      |
|------------|-------------------------|---------------|
| Admin      | admin@example.com       | password123   |
| Instructor | jane@example.com        | password123   |
| Student    | sam@example.com         | password123   |

## How navigation works

- The navbar (`js/api.js` → `initNav()`) checks `/api/auth/me` on every page load and renders links based on the logged-in user's role — a student sees "My learning", an instructor sees "Teaching", an admin sees "Admin".
- Protected pages call `requireUser(['role'])`, which redirects to `/login.html` if not authenticated, or back to the catalog if the role doesn't match.
- The backend enforces the same rules independently via `requireAuth` / `requireRole` middleware, so the API can't be bypassed even if someone edits the frontend or calls it directly.

## Extending it

- Swap `.env` values for production secrets before deploying (never commit `.env`).
- Add HTTPS/reverse proxy (e.g. Nginx) in front of the Node process for production.
- The `password_hash` column uses bcrypt with 10 salt rounds — don't lower this.
- To add richer lesson content (video, file uploads), extend the `lessons` table with a `media_url` column and add a file-upload route.
