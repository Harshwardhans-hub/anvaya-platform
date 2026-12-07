# ANVAYA — Complete Project & Viva Preparation Guide (From Absolute Zero)

> **Project Name:** ANVAYA — An Intelligent Student–Alumni Networking and Mentorship Platform Using Profile-Based Recommendations  
> **Prepared For:** B.Tech CSE Major Project Viva (**Role: Frontend Developer**)  
> **Project Workspace:** `c:\Users\LENOVO\Music\major1`  
> **Primary Evidence:** Actual source code in `client/` and `server/`, `README.md`, `phase1_report.md`–`phase6_report.md`, and the aligned project report ([ANVAYA_Major_Project_Report_Corrected.pdf](file:///c:/Users/LENOVO/Music/major1/ANVAYA_Major_Project_Report_Corrected.pdf)).

---

## Viva Preparation Roadmap

| Lesson | Topic Covered in This Guide |
| :--- | :--- |
| **Section 1** | Honest Project Audit: Actual Source Code vs. Reports |
| **Section 2** | Complete Project Overview (From Zero) |
| **Section 3** | Web & Frontend Development Basics (Special Section for Frontend Developer) |
| **Section 4** | Complete Frontend Architecture (`client/` File-by-File) |
| **Section 5** | Backend Development From Zero (`server/src/`) |
| **Section 6** | Database & MongoDB Atlas From Zero |
| **Section 7** | Complete System Architecture & Request Flow |
| **Section 8** | Authentication & Security Line-by-Line (`bcryptjs` + JWT + Guards) |
| **Section 9** | Recommendation Engine Deep Dive (`40/30/20/10` Weighted Formula vs. TF-IDF) |
| **Section 10** | Every Major ANVAYA Module Explained End-to-End |
| **Section 11** | Folder & Important File-by-File Walkthrough |
| **Section 12** | 55 Analytical "What Happens When / What If..." Viva Questions |
| **Section 13** | Frontend Developer Special Questions, 13-Category Viva Question Bank & Interactive Mock Mode |

---

## 1. Honest Project Audit: Actual Source Code vs. Reports

Before learning a single line of code, you must know **100% truthfully** what is actually coded in `major1` versus what older report drafts claimed. External examiners often catch students by comparing the report PDF with live code.

### Verified Implementation Summary
- **Frontend (`client/`):** React `^19.3.1`, Vite `^8.3.4`, React Router DOM `^7.18.4`, Axios `^1.20.0`, Lucide Icons `^1.61.0`, and **Vanilla CSS3** (`index.css` + 5 component/page CSS files). Runs on `http://localhost:5173`.
- **Backend (`server/`):** Node.js, Express `^5.3.0`, Mongoose `^9.11.2`, `jsonwebtoken ^9.0.3`, `bcryptjs ^3.0.3`, `express-validator ^7.3.2`, `helmet ^8.3.0`, `cors ^2.8.6`, `morgan ^1.12.1`. Runs on `http://localhost:5000`.
- **Database:** MongoDB Atlas (database name: `anvaya`) with **5 Mongoose models**: `User`, `StudentProfile`, `AlumniProfile`, `MentorshipRequest` (containing an embedded `session` object), and `Notification`.
- **Testing & Build Proof:**
  - [phase6_report.md](file:///c:/Users/LENOVO/Music/major1/phase6_report.md) documents **80 total checks** (`68` automated + `12` manual browser E2E checks).
  - Running `npm test` (`server/src/scripts/testPhase6Regression.js`) executes **27 live checks** cleanly (`27 PASSED | 0 FAILED`).
  - `npm run lint` (`oxlint`) passes with **0 errors** (`18 warnings` across 13 files).
  - `npm run build` (`vite build`) compiles **2,012 modules** cleanly with **0 errors**.

### Contradictions Between Older Report Drafts & Actual Code

| Feature / Tech | Older Report Draft (`ANVAYA_Major_Project_Report_final`) | Actual Code in `major1` | Corrected Report Status |
| :--- | :--- | :--- | :--- |
| **Recommendation Engine** | Claimed Python + Scikit-learn + **TF-IDF & Cosine Similarity** | Pure JavaScript **deterministic weighted scoring** in `server/src/controllers/recommendation.controller.js` (**40% Skills + 30% Interests/Expertise + 20% Goals + 10% Branch**) | **Fixed** to exact 40/30/20/10 equations |
| **CSS Framework** | Claimed **Tailwind CSS** | **Vanilla CSS3** with custom CSS variables (`index.css` + per-page `.css`) | **Fixed** to Vanilla CSS3 |
| **Deployment / Infra** | Claimed **Docker & AWS** | Local Vite (`5173`) + Express (`5000`) connected to **MongoDB Atlas** | **Fixed** |
| **Database Collections** | Claimed 8–11 collections (Jobs, Events, Resources, Registrations) | **5 collections only**: `users`, `studentprofiles`, `alumniprofiles`, `mentorshiprequests`, `notifications` | **Fixed** to 5 real schemas |
| **Admin Portal** | Claimed an Admin Verification Dashboard | **No Admin UI page exists.** `admin` is only an enum value in `User.js` (`role: ['student','alumni','admin']`) and allowed on `/alumni` route guard | **Clarified** honestly |
| **Jobs, Events, Resources, Chat, OTP, Social Login** | Described as active modules | **Not implemented.** *(Important catch: marketing cards in `LandingPage.jsx`, meta tags in `index.html`, and perks text in `RegisterPage.jsx` still mention "Jobs & Internships", "Events", and "Learning Resources" as promotional UI copy, and the Directory modal line 517 says "You will receive an email update", even though updates happen via **in-app Notifications**, not email!)* | Listed honestly as **Future Work** |
| **Code Comment Minor Discrepancy** | — | `RegisterPage.jsx` comment line 33 says `salt rounds = 10`, whereas actual code in `User.js` line 110 runs `bcrypt.genSalt(12)` (**12 rounds**). Always trust the code (`12`)! | Noted accurately |

> **Viva Strategy:** Always submit and refer to [ANVAYA_Major_Project_Report_Corrected.pdf](file:///c:/Users/LENOVO/Music/major1/ANVAYA_Major_Project_Report_Corrected.pdf). If an examiner asks *"Why doesn't your app send real emails or have Jobs/Admin tabs?"*, say confidently: *"Sir/Ma'am, our verified implementation focuses cleanly on the core mentorship pipeline—role-based authentication, profiles, searchable alumni directory, 40/30/20/10 weighted recommendations, duplicate-safe mentorship requests, session scheduling, and in-app notifications. Email alerts, Admin approval UI, Jobs, and Events are planned Phase 7+ enhancements."*

---

## 2. Complete Project Overview (From Zero)

### Real-Life Problem & Solution
1. **What problem does ANVAYA solve?** In colleges, student–alumni connections are scattered across Excel sheets, static college pages, or informal WhatsApp/LinkedIn messages. Students cannot search alumni by exact skills/company or understand *which* mentor matches their goals, and there is no structured tracking for requests or meetings.
2. **Who are the active users?**
   - **Students (`role: 'student'`):** Register, build an academic/skill profile, receive ranked mentor recommendations, search/filter the Alumni Directory, send mentorship requests, track status & scheduled sessions, and view notifications.
   - **Alumni Mentors (`role: 'alumni'`):** Register, build an industry profile (company, role, experience, mentorship topics), review incoming mentorship requests (Accept/Decline with feedback notes), schedule 1-on-1 meetings, and view notifications. *(Note: Alumni do NOT see the Alumni Directory tab and are redirected away from `/alumni`, because mentors shouldn't request mentorship from other mentors!)*

### Complete End-to-End User Journey
1. **Student visits `http://localhost:5173/`** → Sees `LandingPage` (which pings `GET /api/health` to show `API Connected`).
2. **Registers & Logs In (`/register` → `/login`)** → Password is encrypted with `bcryptjs` (`12` rounds) in MongoDB; backend returns a signed `JWT` token valid for `7d`; browser saves it in `localStorage['anvaya_token']`.
3. **Completes Profile (`/profile`)** → Student enters branch (`Computer Science and Engineering`), year (`3rd Year`), skills (`React, Node.js, TypeScript`), interests (`System Design`), and career goals. Saved via `PUT /api/profile/me`. Dashboard Profile Strength updates up to `100%`.
4. **Gets Weighted Recommendations (`/dashboard`)** → Dashboard calls `GET /api/recommendations/alumni`. Backend scores every available alumni mentor (`Skills 40% + Interests 30% + Goals 20% + Branch 10%`) and returns ranked matches (`84% Match` with human-readable reasons) plus up to `3` zero-score alumni under **General Discovery**.
5. **Searches Alumni Directory (`/alumni`) & Clicks Request Mentorship** → Clicking **Connect** on Dashboard navigates to `/alumni` with `highlightAlumniUserId`, scrolling to that card and auto-opening the **Connect** modal. Student writes a `>=10` character message and submits `POST /api/mentorship/request`. Backend creates the `MentorshipRequest` (`status: 'pending'`) and inserts a `'request_received'` `Notification` for the alumnus.
6. **Alumnus Reviews & Accepts (`/dashboard`)** → `AppNavbar` polls `GET /api/notifications` every `15` seconds, showing unread badge `1`. Alumnus clicks **Accept Request** (`PUT /api/mentorship/:id/status`), generating a `'request_accepted'` notification for the student.
7. **Alumnus Schedules a Session** → Clicks **Schedule Session**, picks Date, Time (`4:00 PM`), Duration (`45` mins), Mode (`online` or `in-person`), and Google Meet link / Campus venue (`POST /api/mentorship/:id/schedule`). Backend creates a `'session_scheduled'` notification. Both dashboards immediately display the meeting under **Upcoming Scheduled Mentorship Sessions**.

---

## 3. Web & Frontend Development Basics (Special Section for Frontend Developer)

### How a Website Works (Restaurant Analogy)
Think of ANVAYA as a **Restaurant**:
- **Frontend (React + Vite on Port `5173`) = Dining Area & Menu.** What the user sees and clicks in the browser (buttons, forms, cards, colors).
- **HTTP / Axios (`/api/...`) = Waiter.** Carries the user's request (`"Login this student"`, `"Get alumni list"`) to the kitchen and brings JSON data back.
- **Backend (Node.js + Express on Port `5000`) = Kitchen & Chef.** Checks permissions, runs business rules, verifies passwords, calculates recommendation scores.
- **Database (MongoDB Atlas) = Pantry / Storage Room.** Permanently saves user accounts, profiles, requests, and notifications.

### Core Frontend Terms Made Simple
1. **What does a Browser do?** Chrome/Edge downloads HTML, CSS, and JavaScript from Vite (`localhost:5173`), draws pixels on screen (the DOM), and runs JavaScript when you click or type.
2. **HTML, CSS, JavaScript:**
   - **HTML (`client/index.html`):** The skeleton. Surprisingly, ANVAYA's `index.html` has almost *nothing* inside `<body>`: just `<div id="root"></div>` and `<script type="module" src="/src/main.jsx"></script>`. That makes it a **Single-Page Application (SPA)** — the browser never reloads a whole new `.html` page; React swaps screens inside `#root`.
   - **CSS (`Vanilla CSS3`):** Controls colors (`#1D4ED8` Royal Blue, `#F59E0B` Amber Gold, `#06B6D4` Teal Cyan), spacing, and responsiveness via CSS variables in `client/src/index.css` plus page-specific `.css` files (`AuthPages.css`, `DashboardPage.css`, `AlumniDirectoryPage.css`, `StudentProfilePage.css`, `LandingPage.css`, `AppNavbar.css`). **We did NOT use Tailwind CSS.**
   - **JavaScript (ES6+):** Handles clicks, API requests, state updates, and logic.
3. **What is React & Why did we use it?**
   React is a JavaScript library for building **reusable UI components**. In plain HTML/JS, updating 10 mentor cards, a notification bell badge, and tab counts manually with `document.getElementById()` becomes messy and bug-prone. With React, you describe *what the UI should look like for given data (state)*, and React automatically updates only the changed parts cleanly via its Virtual DOM.
4. **What is Vite?**
   Vite (`^8.3.4`) is our fast frontend build tool & dev server.
   - During development (`npm run dev`), it runs on port `5173` with instant **Hot Module Replacement (HMR)** and **proxies** any `/api/...` request to `http://localhost:5000` (configured in `client/vite.config.js`).
   - During production (`npm run build`), it bundles our JSX & CSS into optimized static files inside `client/dist/`.
5. **What is JSX?**
   JSX (**JavaScript XML**) lets us write HTML-like tags directly inside JavaScript functions (e.g., `return <div className="alumni-card">{alumni.name}</div>`). Vite compiles JSX into browser-compatible JavaScript.
6. **Component, Props vs. State:**
   - **Component:** A reusable JavaScript function returning UI JSX. Example: `AppNavbar` (`client/src/components/AppNavbar.jsx`) is reused on Dashboard, Profile, and Alumni Directory pages.
   - **Props (Properties):** Read-only inputs passed *from parent to child* (like function arguments). Example: `<ProtectedRoute allowedRoles={['student', 'admin']} />` passes `allowedRoles` as a prop. Also `state={{ highlightAlumniUserId: rec.user?._id }}` passes navigation state to `AlumniDirectoryPage`.
   - **State:** Private memory *inside* a component that triggers a UI re-render when updated (e.g. `searchTerm`, `loading`, `alumni` list, modal open/closed).
7. **Every React Hook Actually Used in ANVAYA:**

| Hook | What It Does (Simple) | Exact Usage in ANVAYA |
| :--- | :--- | :--- |
| **`useState`** | Gives a component changeable memory & triggers re-render | `LoginPage.jsx` (`formData`, `showPassword`, `formErrors`), `DashboardPage.jsx` (`stats`, `requests`, `recommendations`, `scheduleModalOpen`), `AlumniDirectoryPage.jsx` (`searchTerm`, `selectedCompany`, `page`), `AppNavbar.jsx` (`notifications`, `unreadCount`, `showNotifs`) |
| **`useEffect`** | Runs side effects (API calls, timers, DOM listeners) after render | `AuthContext.jsx` calls `loadUser()` on startup; `LandingPage.jsx` checks `/api/health`; `AppNavbar.jsx` polls `/api/notifications` every `15000ms` & cleans up `clearInterval` on unmount; `AlumniDirectoryPage.jsx` refetches when filters/page change |
| **`useContext` (via custom `useAuth()`)** | Shares global data without passing props down every component | Defined in `AuthContext.jsx`; used in `ProtectedRoute.jsx`, `AppNavbar.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `DashboardPage.jsx`, `StudentProfilePage.jsx` |
| **`useCallback`** | Memoizes (caches) an async function so `useEffect` doesn't infinite-loop | `loadUser` in `AuthContext.jsx`, `loadDashboardData` & `loadRecommendations` in `DashboardPage.jsx`, `fetchAlumni` in `AlumniDirectoryPage.jsx` |
| **`useRef`** | Holds a direct reference to a DOM element without triggering re-renders | `notifRef` in `AppNavbar.jsx` (to detect clicks outside notification dropdown) and `highlightCardRef` in `AlumniDirectoryPage.jsx` (to `.scrollIntoView()` the recommended mentor card) |
| **Router Hooks (`useNavigate`, `useLocation`)** | Programmatic page redirect & reading URL/router state | `useNavigate` redirects to `/dashboard` after login/register; `useLocation` highlights active nav link (`AppNavbar`) & reads `location.state?.highlightAlumniUserId` (`AlumniDirectoryPage`) |

8. **React Router (`react-router-dom ^7.18.4`):** Lets an SPA change URLs (`/login`, `/dashboard`, `/profile`, `/alumni`) cleanly without full-page browser refreshes. `ProtectedRoute.jsx` checks `useAuth()` and renders `<Navigate to="/login" replace />` if unauthenticated, `<Navigate to="/dashboard" replace />` if role is unauthorized, or `<Outlet />` if allowed.
9. **Conditional Rendering:** Showing UI based on state/role using `&&` or ternary `? :`:
   - In `AppNavbar.jsx`: `{user?.role !== 'alumni' && ...}` hides **Alumni Directory** from alumni users.
   - In `DashboardPage.jsx`: `isAlumni ? <AlumniView /> : <StudentView />` renders totally different stats and action controls.
   - Shows loading spinners (`loading && <Loader2 />`) or empty/error alerts (`{authError && <div>...</div>}`).
10. **Forms & Two-Layer Validation:**
    - Controlled inputs bind `value={formData.email}` and `onChange={handleChange}`.
    - Client-side `validate()` in `LoginPage.jsx` / `RegisterPage.jsx` gives instant UX feedback (email regex, password `>=6` chars, confirmPassword match) *before* sending a network request—while server-side `express-validator` / Mongoose guards still enforce rules if someone bypasses the UI.
11. **Axios (`client/src/services/api.js`):** An HTTP client library wrapping `fetch`. We configured ONE shared instance (`baseURL: '/api'`) with a **Request Interceptor** (auto-attaches `Authorization: Bearer <token>` from `localStorage`) and a **Response Interceptor** (on HTTP `401`, clears `anvaya_token` and redirects to `/login`).

---

## 4. Complete Frontend Architecture (`client/` File-by-File)

```
client/
├── index.html                        ← Single HTML shell (<div id="root"></div>)
├── package.json                      ← Scripts (dev, build, lint) & React 19 / Vite 8 / Axios deps
├── vite.config.js                    ← Port 5173 + proxies /api → http://localhost:5000
└── src/
    ├── main.jsx                      ← Mounts <App /> into #root & loads index.css
    ├── index.css                     ← Global design tokens (Royal Blue, Amber, Teal, typography)
    ├── App.jsx                       ← Wraps <AuthProvider> + <BrowserRouter> + 6 <Routes>
    ├── services/
    │   └── api.js                    ← Centralized Axios client + JWT & 401 interceptors
    ├── context/
    │   └── AuthContext.jsx           ← Global auth state (user, loading, login, register, logout, useAuth)
    ├── components/
    │   ├── ProtectedRoute.jsx        ← Blocks unauthenticated users & enforces allowedRoles
    │   ├── AppNavbar.jsx / .css      ← Sticky navbar, role-filtered links, notification bell (15s poll)
    └── pages/
        ├── LandingPage.jsx / .css    ← Public home page + live GET /api/health API status pill
        ├── LoginPage.jsx             ← Email/password form + show/hide toggle + error alerts
        ├── RegisterPage.jsx          ← Student/Alumni card selector + password match validation
        ├── DashboardPage.jsx / .css  ← Role-aware Student (Recommendations, Strength, Requests) & Alumni (Review, Scheduler)
        ├── StudentProfilePage.jsx/.css ← View/Edit form for BOTH Student & Alumni profile fields
        └── AlumniDirectoryPage.jsx/.css ← Search, Company/Skill/Year filters, pagination, Connect modal & demo seeder
```

### Who Depends on Whom? (Boot Sequence)
1. `index.html` → loads `/src/main.jsx`.
2. `main.jsx` → imports `index.css` and `App.jsx`.
3. `App.jsx` → wraps everything in `AuthProvider` (`AuthContext.jsx`), which calls `api.get('/auth/me')` on first load to re-hydrate `user` if `anvaya_token` exists in `localStorage`.
4. Protected pages (`DashboardPage`, `StudentProfilePage`, `AlumniDirectoryPage`) all pass through `ProtectedRoute`, share `AppNavbar`, and call Express exclusively through `services/api.js`.
5. **What happens if `api.js` were missing?** Every page would crash on import; components would have to repeat `http://localhost:5000` and manually copy JWT headers into every request.
6. **What happens if `ProtectedRoute.jsx` were missing?** Anyone typing `/dashboard` or `/alumni` in the browser bar could view the UI shell without logging in (though backend API calls would still fail with `401`!).

---

## 5. Backend Development From Zero (`server/src/`)

### Backend Fundamentals in Plain English
- **What is Node.js & Express.js?** JavaScript normally only runs inside a browser. **Node.js** lets JavaScript run on a server computer. **Express.js** (`^5.3.0`) is a lightweight framework on top of Node.js that listens for URLs like `/api/auth/login`, parses incoming JSON, runs security checks, and returns responses.
- **What is an API & REST API?** An API is a structured messenger contract between Frontend and Backend. **REST** uses standard HTTP methods + resource URLs + JSON data:
  - `GET`: Read data (`/api/profile/alumni`, `/api/recommendations/alumni`)
  - `POST`: Create/submit new data (`/api/auth/login`, `/api/mentorship/request`, `/api/mentorship/:id/schedule`)
  - `PUT`: Update existing data (`/api/profile/me`, `/api/mentorship/:id/status`, `/api/notifications/:id/read`)
  *(Note: ANVAYA uses `GET`, `POST`, and `PUT`; `PATCH` and `DELETE` routes are not exposed by its REST controllers.)*
- **Important HTTP Status Codes Actually Returned by ANVAYA:**
  - `200 OK`: Success (login, profile fetch, stats, status update, scheduling)
  - `201 Created`: New resource saved (`register`, `createRequest`)
  - `400 Bad Request`: Validation error (`<10` char request note, duplicate pending/accepted request, invalid ID)
  - `401 Unauthorized`: Wrong login credentials or missing/expired JWT
  - `403 Forbidden`: Valid login, wrong role (e.g., Alumni calling `/api/recommendations/alumni` or Student trying to Accept a request)
  - `404 Not Found`: Unknown route or target user/request not found
  - `409 Conflict`: Email already registered (`register`)
  - `500 Internal Server Error`: Unexpected server/database exception
- **Middleware (`app.use(...)`):** Checkpoint functions running *before* a route handler executes. Example: `helmet()` (security HTTP headers), `cors()` (allows port `5173` to talk to port `5000`), `morgan('dev')` (console request logs), `express.json({ limit: '10mb' })` (turns request body string into `req.body`), and our custom `protect` / `authorize`.
- **Async/Await & `.env`:** Database queries across the internet to MongoDB Atlas take milliseconds, so controllers use `async`/`await` + `try/catch` instead of freezing the server. Secrets (`MONGODB_URI`, `JWT_SECRET`, `PORT`) live in `server/.env` via `dotenv` so credentials are never hardcoded or committed to Git.

### Actual Backend Flow (`server/src/`)
1. **[server.js](file:///c:/Users/LENOVO/Music/major1/server/src/server.js):** Calls `require('dotenv').config()`, awaits `connectDB()` from [db.js](file:///c:/Users/LENOVO/Music/major1/server/src/config/db.js) (`dbName: 'anvaya'`), and starts `app.listen(5000)`.
2. **[app.js](file:///c:/Users/LENOVO/Music/major1/server/src/app.js):** Configures `helmet`, `cors`, `morgan`, `express.json`, mounts the 6 route files, plus a 404 catch-all and 4-argument global error handler.
3. **Complete Backend API Catalog (All 19 Mounted Routes Across 6 Modules — 18 Feature Endpoints + 1 Health Check):**

| Mount Prefix | Method & Path | Guard / Middleware | Controller Function | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `/api/health` | `GET /` | Public | Inline in `health.routes.js` | Server uptime & Mongoose `readyState` (`connected`) |
| `/api/auth` | `POST /register` | Public + `express-validator` | `auth.controller.register` | Create hashed student/alumni user + issue 7d JWT (`201`) |
| `/api/auth` | `POST /login` | Public + `express-validator` | `auth.controller.login` | Verify bcrypt password + issue 7d JWT (`200`) |
| `/api/auth` | `GET /me` | `protect` | `auth.controller.getMe` | Return `req.user.toSafeObject()` from verified JWT |
| `/api/profile` | `GET /me` | `protect` | `profile.controller.getMyProfile` | Load StudentProfile (auto-creating blank if new) or AlumniProfile |
| `/api/profile` | `PUT /me` | `protect` | `profile.controller.updateMyProfile` | Update logged-in user's own profile & normalize skill arrays |
| `/api/profile` | `GET /alumni` | Public *(guarded in UI `/alumni`)* | `profile.controller.getAlumniDirectory` | Regex/text search, filters (`company`, `skill`, `graduationYear`), distinct filter lists, `limit=9` pagination |
| `/api/profile` | `GET /alumni/:id` | Public | `profile.controller.getAlumniById` | Fetch single mentor by `AlumniProfile._id` or `User._id` |
| `/api/profile` | `POST /seed-alumni` | Public (Dev/Viva Helper) | `profile.controller.seedAlumni` | Idempotently inserts 6 realistic demo Indian alumni mentors |
| `/api/mentorship` | `POST /request` | `protect` (`student` checked in ctrl) | `mentorship.controller.createRequest` | Validates `>=10` chars, dual User/Profile ID lookup, blocks self/duplicates, notifies alumni |
| `/api/mentorship` | `GET /my-requests` | `protect` | `mentorship.controller.getMyRequests` | Returns enriched outgoing (Student) or incoming (Alumni) requests |
| `/api/mentorship` | `PUT /:id/status` | `protect` (assigned Alumni only) | `mentorship.controller.updateRequestStatus` | Accept or reject pending request + optional `responseNote` + notifies student |
| `/api/mentorship` | `POST /:id/schedule` | `protect` (assigned Alumni only) | `mentorship.controller.scheduleSession` | Sets `session` (`date`, `time`, `duration` 15–180m, `mode`, `locationDetails`, `notes`) + notifies student |
| `/api/mentorship` | `GET /sessions` | `protect` | `mentorship.controller.getScheduledSessions` | Fetches `session.isScheduled: true` sorted by `session.date` ascending |
| `/api/mentorship` | `GET /stats` | `protect` | `mentorship.controller.getMentorshipStats` | Computes live status counts & `profileCompletion` (`30..100%`) |
| `/api/notifications` | `GET /`, `PUT /:id/read`, `PUT /read-all` | `protect` | `notification.controller.*` | Lists newest 30 alerts + `unreadCount`, marks one or all read for `req.user._id` |
| `/api/recommendations` | `GET /alumni` | `protect` + `authorize('student')` | `recommendation.controller.getAlumniRecommendations` | Computes 40/30/20/10 scores, `reasons[]`, and separates `score === 0` `discoveryData` |

---

## 6. Database & MongoDB Atlas From Zero

### SQL vs. NoSQL & Core Terms
- **Why a database?** State in React (`useState`) or Node.js memory disappears on refresh or server restart. MongoDB stores data persistently on disk in the cloud (**MongoDB Atlas**).
- **SQL vs. NoSQL (MongoDB):** SQL databases store fixed rows in rigid tables (`JOIN` heavy). MongoDB is a **NoSQL Document Database** storing flexible JSON-like **BSON** (Binary JSON) objects inside **Collections**. MongoDB naturally supports arrays like `skills: ["React", "Node.js"]` without creating extra join tables.
- **Mongoose (`^9.11.2`):** An **ODM (Object Data Modeling)** library for Node.js. A **Schema** defines the blueprint/validation rules (`required`, `minlength`, `enum`), and a **Model** (`mongoose.model('User', userSchema)`) lets us run CRUD operations (`create`, `find`, `findOneAndUpdate`, `countDocuments`).
- **ObjectIds & References:** Every MongoDB document gets a unique 12-byte `_id` (`ObjectId`). Collections link via `type: mongoose.Schema.Types.ObjectId, ref: 'User'` and resolve via `.populate('user', 'name email avatar')` (which fetches linked user fields while leaving out `password`).

### ANVAYA's 5 Real Collections (Database: `anvaya`)
1. **`users` ([User.js](file:///c:/Users/LENOVO/Music/major1/server/src/models/User.js)):** `name`, `email` (`unique: true, lowercase: true`), `password` (`select: false`, `pre('save')` hashes with 12 salt rounds), `role` (`'student'|'alumni'|'admin'`), `avatar`, `timestamps`.
2. **`studentprofiles` ([StudentProfile.js](file:///c:/Users/LENOVO/Music/major1/server/src/models/StudentProfile.js)):** `user` (`ObjectId`, `unique: true`), `branch`, `academicYear`, `skills[]`, `interests[]`, `bio`, `careerGoals`, `githubUrl`, `linkedinUrl`, `portfolioUrl`.
3. **`alumniprofiles` ([AlumniProfile.js](file:///c:/Users/LENOVO/Music/major1/server/src/models/AlumniProfile.js)):** `user` (`ObjectId`, `unique: true`), `graduationYear`, `company`, `designation`, `experience`, `skills[]`, `expertise[]`, `bio`, `location`, `linkedinUrl`, `availableForMentorship` (`true`). Includes a **compound text index** across `company`, `designation`, `skills`, `expertise`, and `bio`.
4. **`mentorshiprequests` ([MentorshipRequest.js](file:///c:/Users/LENOVO/Music/major1/server/src/models/MentorshipRequest.js)):** `student` (`FK → User`), `alumni` (`FK → User`), `topic`, `message` (`10..1000` chars), `status` (`'pending'|'accepted'|'rejected'|'completed'|'cancelled'`), `responseNote`, plus embedded **`session`** (`isScheduled`, `date`, `time`, `duration`, `mode`, `locationDetails`, `notes`) and compound index `{ student: 1, alumni: 1, status: 1 }`.
5. **`notifications` ([Notification.js](file:///c:/Users/LENOVO/Music/major1/server/src/models/Notification.js)):** `recipient` (`FK → User`, indexed), `sender` (`FK → User`), `type` (`'request_received'|'request_accepted'|'request_rejected'|'session_scheduled'|'system'`), `title`, `message`, `relatedId` (`FK → MentorshipRequest`), `isRead` (`false`, indexed).

### Realistic Sample Documents (Fictional Demo Example)
```json
// users document (Password is bcrypt hash — never plain text!)
{ "_id": "6b0dbf09416d9e0c9ab98675", "name": "Ananya Deshmukh", "email": "ananya.demo@anvaya.edu", "role": "student" }

// studentprofiles document (1-to-1 link via user ObjectId)
{ "user": "6b0dbf09416d9e0c9ab98675", "branch": "Computer Science and Engineering", "academicYear": "3rd Year", "skills": ["React", "Node.js", "TypeScript", "System Design"], "interests": ["System Design", "Frontend Architecture"], "careerGoals": "Seeking software engineering internships in scalable backend systems" }

// mentorshiprequests document (with embedded session after scheduling)
{
  "student": "6b0dbf09416d9e0c9ab98675",
  "alumni": "6b0dbf0a416d9e0c9ab98676",
  "topic": "Career Guidance & Placement Prep",
  "message": "Hello Kabir! Looking for guidance on backend systems.",
  "status": "accepted",
  "responseNote": "Accepted! Looking forward to guiding you.",
  "session": { "isScheduled": true, "date": "2026-12-15T00:00:00Z", "time": "04:00 PM", "duration": 45, "mode": "online", "locationDetails": "https://meet.google.com/anvaya-demo-session" }
}
```
> **Viewing in MongoDB Compass:** Open Compass → Paste your Atlas `MONGODB_URI` → Connect → Select database **`anvaya`** → Click any of the 5 collections (`users`, `studentprofiles`, `alumniprofiles`, `mentorshiprequests`, `notifications`) to inspect live records during viva!

---

## 7. Complete System Architecture & Request Flow

```
┌────────┐     ┌──────────────────────────────┐     ┌─────────────────────────────┐
│  User  │ ──▶ │ React + Vite UI (Port 5173)  │ ──▶ │ Axios (services/api.js)     │
└────────┘     │ Login / Dashboard / Alumni   │     │ Attaches Bearer <JWT>       │
               └──────────────────────────────┘     └──────────────┬──────────────┘
                              ▲                                    │ /api/* (Vite Proxy)
                              │ State Update & Re-render           ▼
               ┌──────────────────────────────┐     ┌─────────────────────────────┐
               │ JSON Response (200 / 201 /   │ ◀── │ Express App (Port 5000)     │
               │ 400 / 401 / 403 / 404 / 409) │     │ helmet → cors → json →      │
               └──────────────────────────────┘     │ protect → authorize → ctrl  │
                                                    └──────────────┬──────────────┘
                                                                   │ Mongoose ODM
                                                                   ▼
                                                    ┌─────────────────────────────┐
                                                    │ MongoDB Atlas (db: anvaya)  │
                                                    │ 5 Collections + Indexes     │
                                                    └─────────────────────────────┘
```

### Real Walkthrough: What Happens When Backend/DB Fails?
- **Backend (`port 5000`) stopped:** Vite proxy cannot reach Express → Axios throws network error (`err.response` undefined) → `LandingPage` displays **`API Disconnected`**; login shows fallback error `'Login failed. Please try again.'`.
- **MongoDB disconnected (`MONGODB_URI` invalid or no internet):** On startup, `connectDB()` catches the error and runs `process.exit(1)` so the server does not serve broken half-working routes. If Atlas drops mid-run, queries throw caught exceptions returning `500` JSON instead of crashing Node.

---

## 8. Authentication & Security Line-by-Line (`bcryptjs` + JWT + Guards)

### Security Basics From Zero
- **Authentication vs. Authorization:**
  - **Authentication** = *"Who are you?"* (Verifying email + password at login, or verifying JWT on API requests).
  - **Authorization** = *"What are you allowed to do?"* (Students can view recommendations and send mentorship requests; Alumni cannot view `/alumni` or send requests to other alumni, and only the assigned alumnus can accept/schedule a specific request).
- **Encryption vs. Hashing (Exam Favorite!):**
  - **Encryption** is two-way (with a key, you can decrypt back to original text).
  - **Hashing** is **one-way** (like turning a fruit into juice — you can test if two fruits produce matching juice, but you can never turn juice back into a fruit). Passwords MUST be hashed, never encrypted or stored as plain text, because if a database leaks, nobody (not even the developer!) can recover users' real passwords.
- **What is a Salt & `bcryptjs` (`^3.0.3`)?**
  - If two students use `"password123"`, naive hashes look identical. **Salting** attaches a unique random string per user before hashing so even identical passwords generate completely different hashes.
  - `bcryptjs` runs intentionally slow rounds (**12 salt rounds** in [User.js](file:///c:/Users/LENOVO/Music/major1/server/src/models/User.js)) so hackers trying millions of passwords per second are slowed down massively.
  - *(Viva honesty note: a comment in [RegisterPage.jsx](file:///c:/Users/LENOVO/Music/major1/client/src/pages/RegisterPage.jsx) mentions salt rounds = 10, while actual `User.js` enforces **12** — always verify runtime behavior in backend model code!)*
- **What is JWT (JSON Web Token)?**
  - A compact signed pass (`xxxxx.yyyyy.zzzzz`) issued after login: **Header** (algorithm) `.` **Payload** (`{ id: userId, iat, exp }`) `.` **Signature** (HMAC SHA-256 computed with `process.env.JWT_SECRET`).
  - Why is it safe? Anyone can decode Base64Url to read `id`, **but nobody can change `id` to another user's ID** without `JWT_SECRET`, because `jwt.verify()` detects signature mismatch and rejects it (`401`).

### Complete Line-by-Line ANVAYA Flow

#### Step A: Registration (`POST /api/auth/register`)
1. `express-validator` checks non-empty `name`, valid `email`, `password >= 6`, and valid `role` (`'student'` or `'alumni'`).
2. `auth.controller.js` checks if email already exists → if yes, returns `409 Conflict`.
3. `User.create(...)` triggers the Mongoose `pre('save')` middleware in [User.js](file:///c:/Users/LENOVO/Music/major1/server/src/models/User.js), which runs `bcrypt.genSalt(12)` + hashes `password`. The `password` field has `select: false` so normal `.find()` queries exclude it automatically.
4. Controller auto-creates a linked blank `StudentProfile` (for students) or `AlumniProfile` (for alumni) with `user: user._id`.
5. `jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' })` creates the token and returns **`201 Created`** with `{ token, user: user.toSafeObject() }`.

#### Step B: Login (`POST /api/auth/login`)
1. User submits email & password in [LoginPage.jsx](file:///c:/Users/LENOVO/Music/major1/client/src/pages/LoginPage.jsx) → frontend `validate()` checks email format & password presence → calls `useAuth().login()`.
2. `auth.controller.js` runs `User.findOne({ email }).select('+password')` and compares the typed plain password with the stored bcrypt hash.
3. **Security Highlight (Anti-Enumeration):** Whether the email does not exist OR the password is wrong, ANVAYA returns the **exact same error**: `401` `"Invalid email or password"`. This prevents attackers from discovering which emails are registered on the campus.
4. On success (`200 OK`), [AuthContext.jsx](file:///c:/Users/LENOVO/Music/major1/client/src/context/AuthContext.jsx) stores the token via `localStorage.setItem('anvaya_token', token)` and sets React state `user`.

#### Step C: Protected Requests, Guards & Page Refresh Persistence
1. **Frontend API Interceptor ([api.js](file:///c:/Users/LENOVO/Music/major1/client/src/services/api.js)):** Before *every* Axios request leaves the browser, the request interceptor reads `localStorage.getItem('anvaya_token')` and sets `config.headers.Authorization = 'Bearer ' + token`.
2. **Backend `protect` Middleware ([auth.middleware.js](file:///c:/Users/LENOVO/Music/major1/server/src/middleware/auth.middleware.js)):** Parses the `Bearer` header → runs `jwt.verify(token, process.env.JWT_SECRET)` → loads current user from MongoDB → attaches `req.user` → calls `next()`. Missing/expired/tampered tokens stop here with `401`.
3. **Backend Role Guard (`authorize('student')`):** Checks `req.user.role`. If an alumnus tries calling `/api/recommendations/alumni`, backend returns **`403 Forbidden`**.
4. **Frontend Route Guard ([ProtectedRoute.jsx](file:///c:/Users/LENOVO/Music/major1/client/src/components/ProtectedRoute.jsx)):**
   - While `AuthContext` verifies a saved token on page refresh (`GET /api/auth/me`), `loading` is `true` → displays a centered `Loader2` spinner instead of flashing `/login`.
   - If `!isAuthenticated`, redirects to `<Navigate to="/login" replace />`.
   - If `allowedRoles` (`['student', 'admin']` on `/alumni`) does not include `user?.role`, redirects to `<Navigate to="/dashboard" replace />`.
5. **Auto-Logout on Expired/Rejected Token:** If any API call returns `401` (e.g., after 7-day expiry or invalid signature), the Axios response interceptor deletes `anvaya_token` from `localStorage` and navigates to `/login`.
6. **Manual Logout:** Because JWT is stateless (no server session table), clicking Logout simply removes `anvaya_token` from `localStorage` and resets `user` state to `null`.

### Common Failure Points & Honest Security Trade-offs
- **Forgot `JWT_SECRET` in `server/.env`:** `jwt.sign` / `jwt.verify` fails with server `500` or invalid signature errors.
- **`localStorage` XSS trade-off:** Storing JWT in `localStorage` is simple for SPA local/development use, though `httpOnly` Secure cookies protect against XSS JavaScript token theft in production. React's JSX automatic escaping, `helmet` security HTTP headers, and `express-validator` input validation reduce injection risks.

---

## 9. Recommendation Engine Deep Dive

### Matching Approaches Explained (and What ANVAYA Actually Runs)
A **recommendation system** ranks items (here, available alumni mentors) from most relevant to least relevant for a specific user (a student).

| Technique | How It Works | Implemented in ANVAYA? |
| :--- | :--- | :--- |
| **Deterministic Weighted Profile Matching** | Compares structured fields (`skills`, `interests`, `careerGoals`, `branch`) with fixed percentage weights (`40/30/20/10`) and generates human-readable reasons. | **YES — Core Engine** ([recommendation.controller.js](file:///c:/Users/LENOVO/Music/major1/server/src/controllers/recommendation.controller.js)) |
| **TF-IDF + Cosine Similarity** | Converts long free-text essays into weighted word-frequency vectors (TF-IDF penalizes common words globally, rewards rare terms) and measures angle similarity (`0..1`). | **NO — Mentioned only as literature/future scope** |

> **Examiner Winning Answer:** *"We chose deterministic weighted scoring (`40/30/20/10`) over TF-IDF or black-box ML because in a student–alumni portal, technical skills deserve the highest priority (`40%`), cold-start works immediately from Day 1 with small campus datasets, and students see transparent match reasons on every card."*

### Exact ANVAYA Formula & Algorithm Walkthrough
When a student calls `GET /api/recommendations/alumni?limit=6`:
1. **Load Candidate Pool:** Fetches the logged-in student's `StudentProfile` and all `AlumniProfile` documents where `availableForMentorship: true`, `.populate('user', '_id name avatar role')` (**note: alumni `email` is deliberately omitted from response for privacy**).
2. **Tokenization (`toTokens`) & Stop-Word Removal (`STOP_WORDS`):**
   - Array fields (`skills`, `interests`, `expertise`) stay as lowercased phrases (e.g., `"frontend architecture"`).
   - Free-text fields (`careerGoals`, `branch`) are split by spaces/commas, stripped of punctuation, and words `length <= 2` or noise words (`"and"`, `"the"`, `"for"`, `"seeking"`, etc.) are dropped via `STOP_WORDS`.
3. **Flexible Substring / Prefix Matching (`countMatches(aList, bList)`):**
   - Two tokens count as a match if either phrase contains the other (`a.includes(b) || b.includes(a)`), **OR** if any word of `length >= 4` inside them matches (`aw.includes(bw) || bw.includes(aw)`, so `"engineer"` matches `"engineering"`!).
4. **4-Component Score Equation (Maximum = `100`):**
   $$\text{Score} = S_{\text{skills}} + S_{\text{interests}} + S_{\text{goals}} + S_{\text{branch}}$$
   - **Skills (`40` pts max):** `Math.min(40, Math.round((skillCount / Math.max(studentSkills.length, 1)) * 40))` *(Student skills matched against Alumnus skills)*
   - **Interests ↔ Expertise (`30` pts max):** `Math.min(30, Math.round((interestCount / Math.max(studentInterests.length, 1)) * 30))` *(Student interests matched against Alumnus `expertise` + `skills`)*
   - **Career Goals ↔ Expertise (`20` pts max):** `Math.min(20, Math.round((goalCount / Math.max(careerGoalTokens.length, 1)) * 20))` *(Meaningful `careerGoals` tokens matched against Alumnus `expertise`, `skills`, `designation`, `bio`)*
   - **Branch Relevance (`10` pts binary):** `+10` if `branch` tokens match any of alumnus `designation`, `company`, `skills`, or `expertise`; otherwise `0`.
5. **Ranked Split (`data` vs. `discoveryData`):**
   - Candidates with **`score > 0`** are sorted descending, paginated (`limit` defaults to `6`, capped at `20`), and returned in `data` with human-readable `reasons[]` and color-coded badge tiers in [DashboardPage.jsx](file:///c:/Users/LENOVO/Music/major1/client/src/pages/DashboardPage.jsx) (`>=60` High Green, `>=30` Medium Amber, `<30` Low).
   - Candidates with **`score === 0`** are separated into **`discoveryData`** (up to **3** mentors) labeled **`General Discovery`**, preventing 0%-match mentors from cluttering personalized top recommendations!

### Worked Numerical Example (Viva Demo Calculation)
Suppose a **Student** has:
- `skills`: `["React", "JavaScript", "Node.js"]` (3 tokens)
- `interests`: `["Frontend Architecture", "Cloud Computing"]` (2 tokens)
- `careerGoals`: `"Full Stack Engineer"` → meaningful tokens: `["full", "stack", "engineer"]` (3 tokens)
- `branch`: `"Computer Science Engineering"` → tokens: `["computer", "science", "engineering"]`

And an **Alumnus** has:
- `skills`: `["React", "Node.js", "TypeScript"]`
- `expertise`: `["Frontend Architecture", "System Design"]`
- `designation`: `"Senior Software Engineer"`

**Step-by-Step Score Calculation:**
1. **Skills (`40`):** `"React"` and `"Node.js"` match (`2` of `3`). `Math.round((2 / 3) * 40)` = `Math.round(26.67)` = **`27` / 40**.
2. **Interests (`30`):** `"Frontend Architecture"` matches (`1` of `2`). `Math.round((1 / 2) * 30)` = **`15` / 30**.
3. **Career Goals (`20`):** `"engineer"` matches `"Senior Software Engineer"` (`1` of `3`). `Math.round((1 / 3) * 20)` = `Math.round(6.67)` = **`7` / 20**.
4. **Branch (`10`):** `"engineering"` shares `length >= 4` match with `"engineer"` (`"engineering".includes("engineer")`) → **`10` / 10**.
- **Final Match Score:** `27 + 15 + 7 + 10` = **`59%`** (Amber Medium tier!). If the alumnus also adds `"JavaScript"`, Skills jumps to `40/40` → **`72%`** (Green High tier!).
- **Missing Profile Edge Case:** If a new student has empty `skills`, `interests`, `careerGoals`, and `branch`, `score` is `0` for everyone, so `data` is `[]` and up to 3 alumni appear safely under **General Discovery** with a dashboard prompt encouraging profile completion.

---

## 10. Every Major ANVAYA Module Explained End-to-End

| # | Module | Frontend Files | Backend Route & Controller | DB Model(s) | Key Validations & Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Account Registration** | `RegisterPage.jsx`, `AuthContext.jsx` | `POST /api/auth/register` (`auth.controller.register`) | `User`, `StudentProfile` / `AlumniProfile` | Checks `name >= 2`, valid email, `password >= 6`, `password === confirmPassword`; checks duplicate email (`409`); auto-creates role profile; issues 7d JWT (`201`). |
| **2** | **Login & Session Restore** | `LoginPage.jsx`, `AuthContext.jsx`, `ProtectedRoute.jsx` | `POST /api/auth/login`, `GET /api/auth/me` (`auth.controller`) | `User` | Generic `401` on wrong email/password; stores `anvaya_token`; restores `user` on page refresh (`loadUser` on mount). |
| **3** | **Student Profile** | `StudentProfilePage.jsx` | `GET /api/profile/me`, `PUT /api/profile/me` (`profile.controller`) | `StudentProfile` | Manages `branch`, `academicYear`, comma-parsed `skills[]` & `interests[]`, `bio`, `careerGoals`, `githubUrl`, `linkedinUrl`, `portfolioUrl`. |
| **4** | **Alumni Profile** | `StudentProfilePage.jsx` *(role-adapted UI)* | `GET /api/profile/me`, `PUT /api/profile/me` (`profile.controller`) | `AlumniProfile` | Manages `company`, `designation`, `graduationYear`, `experience`, `skills[]`, `expertise[]`, `location`, `bio`, `linkedinUrl`, `availableForMentorship`. |
| **5** | **Alumni Directory & Seeding** | `AlumniDirectoryPage.jsx` | `GET /api/profile/alumni`, `GET /api/profile/alumni/:id`, `POST /api/profile/seed-alumni` | `AlumniProfile`, `User` | Only students/admins can open `/alumni` in router/navbar; button triggers idempotent seeding of demo Indian alumni mentors for instant testing. |
| **6** | **Multi-Criteria Search & Filtering** | `AlumniDirectoryPage.jsx` | `GET /api/profile/alumni` (`?search=&company=&skill=&graduationYear=&page=&limit=9`) | `AlumniProfile` | Regex/text matching across name, role, company, skills, expertise; returns dynamic dropdown filter lists + pagination metadata (`9` per page). |
| **7** | **Smart Recommendations & Discovery** | `DashboardPage.jsx` | `GET /api/recommendations/alumni?limit=6` (`recommendation.controller`) | `StudentProfile`, `AlumniProfile` | Protected + student-only (`authorize('student')`); returns scored matches (`data`) with `reasons[]` + fallback unranked `discoveryData`; links to `/alumni` with `highlightAlumniUserId` state. |
| **8** | **Mentorship Requests** | `AlumniDirectoryPage.jsx` modal | `POST /api/mentorship/request` (`mentorship.controller.createRequest`) | `MentorshipRequest`, `Notification` | Rejects non-students, `<10` char message (`400`), self-requests (`400`), missing/non-alumni targets (`404`), and duplicate `'pending'`/`'accepted'` requests (`400`); triggers `request_received` notification. |
| **9** | **Accept / Decline Requests** | `DashboardPage.jsx` | `GET /api/mentorship/my-requests`, `PUT /api/mentorship/:id/status` | `MentorshipRequest`, `Notification` | Verified assigned alumnus accepts (`accepted`) or rejects (`rejected`) pending requests with optional `responseNote`; creates student notification (`request_accepted` / `request_rejected`). |
| **10** | **Session Scheduling** | `DashboardPage.jsx` schedule modal | `POST /api/mentorship/:id/schedule`, `GET /api/mentorship/sessions` | `MentorshipRequest`, `Notification` | Only accepted requests can be scheduled by assigned alumnus (`date`, `time`, `duration` 15–180m, `mode`, `locationDetails`, `notes`); creates `session_scheduled` notification. |
| **11** | **Notifications & Live Stats** | `AppNavbar.jsx`, `DashboardPage.jsx` | `GET /api/notifications`, `PUT .../read`, `GET /api/mentorship/stats` | `Notification`, `MentorshipRequest`, profiles | `AppNavbar` polls `/api/notifications` every `15s` with unread badge + click-outside close; `/stats` calculates live request counters & `profileCompletion` (`30..100%`). |

---

## 11. Folder & Important File-by-File Walkthrough

### Frontend Inventory (`client/src/` — 22 files)
| File Path | Lines | Exact Purpose | Key Dependents / Connections | What Breaks If Deleted? |
| :--- | :--- | :--- | :--- | :--- |
| `client/src/main.jsx` | 18 | React entry point (`createRoot`); mounts `<App />` inside `StrictMode`. | `index.html`, `App.jsx`, `index.css` | Entire website renders a blank white page. |
| `client/src/App.jsx` | 55 | Root router + wraps whole app inside `<AuthProvider>` and `<BrowserRouter>`. | `main.jsx`, all pages, `ProtectedRoute` | No pages or routes work. |
| `client/src/index.css` | 409 | Global CSS variables, typography, reset, shared buttons, badges. | Imported by `main.jsx` | Whole UI loses consistent colors, fonts, and button styling. |
| `client/src/services/api.js` | 53 | Configured Axios instance (`baseURL: '/api'`), JWT request injector, `401` auto-logout handler. | Imported by `AuthContext`, `AppNavbar`, all data pages | Every API call fails (`401` / unhandled requests / no Bearer token). |
| `client/src/context/AuthContext.jsx` | 135 | Global auth brain (`user`, `loading`, `error`, `login`, `register`, `logout`, `useAuth()`). | Wrapped in `App.jsx`; used in navbar & all pages | No component knows who is logged in. |
| `client/src/components/ProtectedRoute.jsx` | 52 | Route gatekeeper checking `loading`, `isAuthenticated`, and `allowedRoles`. | Used in `App.jsx` around private routes | Unauthenticated visitors can open `/dashboard` or alumni can view `/alumni`. |
| `client/src/components/AppNavbar.jsx` + `.css` | 240 + 363 | Top sticky bar, role-aware nav links (`Alumni Directory` hidden for alumni), 15s notification bell, logout. | Rendered inside `DashboardPage`, `AlumniDirectoryPage`, `StudentProfilePage` | Users lose navigation, notifications dropdown, and logout button. |
| `client/src/pages/LandingPage.jsx` + `.css` | 282 + 519 | Public homepage, live `/api/health` badge, platform overview cards (with static future feature showcase). | Mapped to `/` in `App.jsx` | Root URL fails to render; visitors have no landing entry. |
| `client/src/pages/LoginPage.jsx` + `AuthPages.css` | 218 + 460 | Controlled login form, regex validation, password toggle, calls `useAuth().login()`. | Mapped to `/login` in `App.jsx` | Existing users cannot sign in. |
| `client/src/pages/RegisterPage.jsx` | 384 | Student/Alumni role cards, validation (`password >= 6`, match check), calls `useAuth().register()`. | Mapped to `/register` in `App.jsx` | New students/alumni cannot register. |
| `client/src/pages/DashboardPage.jsx` + `.css` | 1184 + 994 | Biggest UI file: KPI stats, profile strength bar, Student recommended/discovery cards + outgoing requests, Alumni incoming queue + Accept/Decline/Schedule modals + Upcoming Sessions. | Mapped to `/dashboard` | Main signed-in hub disappears for both students and alumni. |
| `client/src/pages/AlumniDirectoryPage.jsx` + `.css` | 671 + 491 | Student-only mentor search, 3 dropdown filters, 9-per-page pagination, highlight navigation target, Demo Seed button, Request Mentorship modal. | Mapped to `/alumni` | Students cannot search alumni or submit mentorship requests. |
| `client/src/pages/StudentProfilePage.jsx` + `.css` | 708 + 332 | Dual-mode profile editor adapting form fields dynamically for `student` vs `alumni` roles. | Mapped to `/profile` | Users cannot update skills/expertise, hurting recommendation accuracy. |

### Backend Inventory (`server/src/` — 26 files)
| Layer / Files | Exact Role & Line Count Summary |
| :--- | :--- |
| **Bootstrap & Config** | `server.js` (33L: `dotenv`, `connectDB()`, `app.listen`), `config/db.js` (28L: Mongoose connection to `dbName: 'anvaya'`), `app.js` (72L: `helmet`, `cors`, `morgan`, `express.json`, 6 route mounts, 404/error handlers). |
| **Security Middleware** | `middleware/auth.middleware.js` (90L): `protect` (JWT decode & attach `req.user`) + `authorize(...roles)` (role check `403`). |
| **5 Mongoose Models** | `User.js` (129L: hash `pre('save')` 12 rounds, `toSafeObject()`), `StudentProfile.js` (79L), `AlumniProfile.js` (93L: text index), `MentorshipRequest.js` (106L: embedded `session`), `Notification.js` (60L: `isRead` index). |
| **6 Route Modules** | `health.routes.js` (40L), `auth.routes.js` (75L), `profile.routes.js` (28L), `mentorship.routes.js` (27L), `notification.routes.js` (21L), `recommendation.routes.js` (22L). |
| **5 Controllers** | `auth.controller.js` (195L), `profile.controller.js` (489L), `mentorship.controller.js` (487L), `notification.controller.js` (107L), `recommendation.controller.js` (346L). |
| **6 Scripts & Automated Tests** | `seedAlumni.js` (150L), `diagnoseScores.js` (156L), `testPhase3.js` (101L), `testPhase4.js` (205L), `testPhase5.js` (311L), `testPhase6Regression.js` (527L — invoked by `npm test`, 27 assertions). |

---

## 12. 55 Analytical "What Happens When / What If..." Viva Questions

Examiners love testing whether you understand **cause and effect** rather than memorized definitions. Study these 55 scenario questions grouped by difficulty.

### Part A: Beginner Scenarios (Q1 – Q15)

**Q1. What happens when a logged-in user refreshes (`F5`) the browser?**
- **Internal Flow:** `localStorage` survives page refresh, unlike React `useState`. When React remounts, `<AuthProvider>` runs `useEffect` → `loadUser()`, sees `anvaya_token`, sends `GET /api/auth/me` with `Bearer <token>`, and restores `user`. Meanwhile, `ProtectedRoute` shows a `Loader2` spinner so the user is not flashed back to `/login`.
- **Viva Answer (Speak):** *"React state clears on refresh, but our JWT in `localStorage` remains. `AuthContext` automatically calls `/api/auth/me` on mount to validate the token and reload the user session seamlessly."*
- **Follow-up:** *What if the token became invalid while the tab was closed?* → Backend returns `401`, and our Axios response interceptor clears `localStorage` and redirects to `/login`.

**Q2. What happens when a user enters a wrong password during login?**
- **Internal Flow:** `LoginPage.jsx` submits credentials → `auth.controller.js` fetches `User` with `.select('+password')` → `bcryptjs.compare()` returns `false` → backend sends `401` `"Invalid email or password"`. Frontend shows the error banner without navigating.
- **Viva Answer (Speak):** *"`bcryptjs.compare()` checks the entered password against the stored salted hash. When it fails, Express returns `401` with a generic error message so attackers cannot tell whether the email exists or not."*
- **Follow-up:** *Why compare hashes instead of decrypting the stored password?* → Because bcrypt hashing is mathematically one-way.

**Q3. What happens if someone manually types `/dashboard` in the browser without logging in?**
- **Internal Flow:** React Router hits `<ProtectedRoute />` wrapping `/dashboard` in `App.jsx`. Since `isAuthenticated` (`!!user`) is `false`, `ProtectedRoute` immediately returns `<Navigate to="/login" replace />`.
- **Viva Answer (Speak):** *"`ProtectedRoute` checks `isAuthenticated` from `AuthContext`. If the user is not logged in, React Router redirects them to `/login` before rendering Dashboard UI."*
- **Follow-up:** *Wait — what if a hacker bypasses React Router using Postman?* → Backend `protect` middleware still blocks `/api/mentorship/*` and `/api/profile/me` with `401`.

**Q4. What happens if an Alumnus tries to open `/alumni` (Alumni Directory)?**
- **Internal Flow:** First, `AppNavbar.jsx` hides the `Alumni Directory` link when `user?.role === 'alumni'`. Second, even if they manually type `/alumni` in the address bar, `App.jsx` wraps `/alumni` with `<ProtectedRoute allowedRoles={['student', 'admin']} />`, which redirects alumni back to `/dashboard`.
- **Viva Answer (Speak):** *"We restricted `/alumni` to students and admins because an alumni mentor receives mentorship requests from students rather than searching peers to request mentorship from."*
- **Follow-up:** *Is that blocked on the backend too?* → Yes, `mentorship.controller.createRequest` checks `req.user.role` and rejects non-students.

**Q5. What happens if the backend server (`localhost:5000`) stops running while the frontend is open?**
- **Internal Flow:** Vite's proxy cannot reach Express on `5000`. Axios catches a network error (`err.response` undefined). `LandingPage.jsx`'s health badge switches to **`API Disconnected`**, and login/forms display a fallback message like `'Login failed. Please try again.'`.
- **Viva Answer (Speak):** *"The React shell stays visible, Vite's `/api` proxy returns an error, `LandingPage` shows `API Disconnected`, and our try/catch handlers display safe error alerts instead of crashing."*
- **Follow-up:** *Does React itself crash when an API is down?* → No, because async calls handle errors inside `try/catch` and `AuthContext`.

**Q6. What happens when MongoDB Atlas is disconnected when starting the backend?**
- **Internal Flow:** `server.js` awaits `connectDB()`. In `config/db.js`, if `mongoose.connect()` fails, the catch block logs the error and calls `process.exit(1)` so the backend stops cleanly.
- **Viva Answer (Speak):** *"Our startup sequence checks the MongoDB Atlas connection first via `connectDB()`. On failure, `process.exit(1)` prevents the API server from accepting requests without a database."*
- **Follow-up:** *How can we verify database status on a running server?* → Open `/api/health`, which reports Mongoose connection state.

**Q7. What happens when a user's JWT expires (after `7d`)?**
- **Internal Flow:** On the next protected API call, `protect` middleware runs `jwt.verify()` which rejects the expired token (`401`). `services/api.js` response interceptor catches `401`, runs `localStorage.removeItem('anvaya_token')`, and redirects to `/login`.
- **Viva Answer (Speak):** *"Express returns `401 Unauthorized` from `protect`, and our Axios response interceptor automatically clears `localStorage` and redirects the user to `/login`."*
- **Follow-up:** *Where is the 7-day expiry configured?* → `{ expiresIn: process.env.JWT_EXPIRE || '7d' }` in `auth.controller.js`.

**Q8. What happens when a Student tries to register with an email that already exists?**
- **Internal Flow:** `auth.controller.register` finds an existing `User` with that email (normalized to lowercase in `UserSchema`) and returns **`409 Conflict`**. `RegisterPage.jsx` displays the error message without navigating.
- **Viva Answer (Speak):** *"Email is marked `unique: true` in `User.js`, and the controller explicitly checks for existing emails and returns HTTP `409 Conflict` with a readable error banner."*
- **Follow-up:** *What happens if two users try `"Student@Edu.com"` and `"student@edu.com"`?* → `lowercase: true` normalizes both, preventing case duplicates.

**Q9. What happens when a Student submits a mentorship request with fewer than 10 characters?**
- **Internal Flow:** Both frontend modal UX (`AlumniDirectoryPage.jsx`) and backend (`mentorship.controller.js` line check) validate `message`. Backend returns **`400 Bad Request`**, blocking empty or low-effort one-word requests.
- **Viva Answer (Speak):** *"Both client UI validation and backend controller checks require a meaningful introduction message of at least 10 characters before creating a `MentorshipRequest`."*
- **Follow-up:** *Where does the max message length rule live?* → `maxlength: 1000` in `MentorshipRequestSchema`.

**Q10. What happens if a Student tries sending a duplicate mentorship request to the same Alumnus?**
- **Internal Flow:** `mentorship.controller.createRequest` checks if a request between that `student` and `alumni` already exists with status `'pending'` or `'accepted'`. If found, it returns `400 Bad Request`.
- **Viva Answer (Speak):** *"Our controller blocks duplicate active requests (`pending` or `accepted`) for the same student–mentor pair so students cannot spam the same mentor."*
- **Follow-up:** *Can a student send a new request after a previous one was `rejected`?* → Yes, only `'pending'` and `'accepted'` block new requests.

**Q11. What happens when a Student updates their `skills` and opens the Dashboard again?**
- **Internal Flow:** `StudentProfilePage.jsx` sends `PUT /api/profile/me` → Mongoose saves updated `skills[]` to `studentprofiles` → on navigating to `/dashboard`, `DashboardPage.jsx` fetches `/api/recommendations/alumni` and `/api/mentorship/stats`, producing updated percentages and profile strength immediately.
- **Viva Answer (Speak):** *"Because recommendations are computed dynamically on each `/api/recommendations/alumni` call from live database profiles, updating skills immediately changes match percentages and mentor order."*
- **Follow-up:** *Is any pre-computed cache used for scores?* → No cache; always fresh from live profiles.

**Q12. What happens if a brand-new Student has zero skills, zero interests, and empty career goals?**
- **Internal Flow:** In `recommendation.controller.js`, every candidate scores `0`. `Math.max(studentSkills.length, 1)` prevents division by zero! Zero-score alumni are excluded from `data` and placed in `discoveryData` (up to 3 mentors), rendered in `DashboardPage.jsx` under **`General Discovery`**.
- **Viva Answer (Speak):** *"`Math.max(..., 1)` avoids division-by-zero errors, and zero-match candidates are cleanly separated into a `General Discovery` section instead of showing misleading `0%` top recommendations."*
- **Follow-up:** *What Profile Strength does a blank account start with?* → `30%` base score in `mentorship.controller.getMentorshipStats`.

**Q13. What happens step-by-step when an Alumnus clicks "Accept" on a pending request?**
- **Internal Flow:** `DashboardPage.jsx` sends `PUT /api/mentorship/:id/status` with `{ status: 'accepted', responseNote }` → controller verifies logged-in user owns the request as `alumni`, updates MongoDB status, creates a `Notification` (`type: 'request_accepted'`) for the student, and refreshes stats + request tabs.
- **Viva Answer (Speak):** *"The backend verifies the alumnus owns that request, updates status to `accepted`, saves any response note, creates an in-app notification for the student, and unlocks the 'Schedule Session' button."*
- **Follow-up:** *Can another alumnus accept someone else's request via Postman?* → No, the controller checks that `request.alumni` matches `req.user._id`.

**Q14. What happens after an Alumnus schedules a mentorship session (`POST /api/mentorship/:id/schedule`)?**
- **Internal Flow:** Backend validates the request is `accepted` and belongs to that alumnus, stores embedded `session: { isScheduled: true, date, time, duration, mode, locationDetails, notes }`, creates a `'session_scheduled'` `Notification` for the student, and both Student & Alumni dashboards show it in Upcoming Sessions via `GET /api/mentorship/sessions`.
- **Viva Answer (Speak):** *"Scheduling embeds session date, time, duration, mode, and meeting link directly inside the `MentorshipRequest` document and triggers a `session_scheduled` notification for the student."*
- **Follow-up:** *How are upcoming sessions ordered?* → Sorted ascending by `session.date` so the nearest session appears first.

**Q15. What happens when a user types an unknown URL like `/random-page`?**
- **Internal Flow:** In `client/src/App.jsx`, the last route is `<Route path="*" element={<Navigate to="/" replace />} />`. Unmatched routes bounce cleanly back to Landing Page without showing an ugly browser 404.
- **Viva Answer (Speak):** *"A wildcard `*` route in `App.jsx` redirects any unknown frontend URL safely back to the home page `/`."*
- **Follow-up:** *What happens for an unknown backend API URL like `/api/xyz`?* → Express returns a JSON `404` response from the fallback middleware in `app.js`.

---

### Part B: Intermediate Scenarios (Q16 – Q35)

**Q16. Why does React's `useEffect` run twice in development when `ANVAYA` loads locally?**
- **Flow & Answer:** In `client/src/main.jsx`, `<App />` is wrapped in `<StrictMode>`. In development, React 19 intentionally mounts, unmounts, and remounts components to help catch missing cleanups (like our `clearInterval` on the `15s` notification poll in `AppNavbar.jsx`). Production builds (`npm run build`) run `useEffect` once.

**Q17. What happens if we forget cleanup (`return () => clearInterval(...)`) inside `AppNavbar.jsx`?**
- **Flow & Answer:** Every time `AppNavbar` re-mounts or user logs out/in, old timers keep polling `/api/notifications` every 15 seconds in memory (memory leak + duplicate API traffic + `401` redirects after logout).

**Q18. What happens if someone submits `RegisterPage` while `password` and `confirmPassword` differ?**
- **Flow & Answer:** `RegisterPage.jsx`'s client-side `validate()` catches `password !== confirmPassword` before any Axios call runs, saving unnecessary network traffic and showing field-level error text immediately.

**Q19. What happens when a Student clicks "View Mentor Profile" on a Dashboard recommendation card?**
- **Flow & Answer:** `DashboardPage.jsx` uses `<Link to="/alumni" state={{ highlightAlumniUserId: rec.user?._id }}>`. `AlumniDirectoryPage.jsx` reads `location.state?.highlightAlumniUserId`, keeps a ref (`highlightCardRef`), and smoothly highlights/scrolls to that mentor card.

**Q20. What happens if `AlumniDirectoryPage` is on Page 2 (`page = 2`) and the Student types a search query matching only 2 mentors?**
- **Flow & Answer:** Search/filter state changes reset `page` back to `1` before calling `GET /api/profile/alumni`. Without resetting `page`, requesting `page=2` when only 2 matches exist (`limit=9`) would return an empty screen falsely saying "No mentors found".

**Q21. What happens when someone hits `Load Demo Mentors` on `AlumniDirectoryPage` twice?**
- **Flow & Answer:** `handleSeedDemoAlumni` calls `POST /api/profile/seed-alumni?force=true` idempotently so demo Indian alumni records aren't duplicated into duplicate user errors; then `fetchAlumni()` reloads the list.

**Q22. Why does `StudentProfilePage.jsx` handle both Students and Alumni instead of two separate pages?**
- **Flow & Answer:** Both roles share identical layout structure, card styling, validation helpers, API endpoint (`GET/PUT /api/profile/me`), and AuthContext hook. Checking `user?.role === 'alumni'` dynamically toggles company/designation fields vs. branch/year fields with zero UI duplication.

**Q23. What happens when an Alumni clicks "My Profile" and edits `skills` with commas like `"React, Node.js, , TypeScript"`?**
- **Flow & Answer:** Both client and server normalize comma-separated inputs by trimming spaces and filtering empty strings (`skills: ["React", "Node.js", "TypeScript"]`) before saving to `alumniprofiles`, ensuring clean badges and accurate matching.

**Q24. What happens if `DashboardPage.jsx` receives an empty `my-requests` list (`[]`)?**
- **Flow & Answer:** Conditional rendering displays clean empty-state cards (e.g., encouraging students to explore Alumni Directory, or informing alumni they have no incoming requests yet) rather than throwing `Cannot read properties of undefined`.

**Q25. What happens when `DashboardPage.jsx` fetches stats, requests, and sessions at once?**
- **Flow & Answer:** It uses `Promise.all([api.get('/mentorship/stats'), api.get('/mentorship/my-requests'), api.get('/mentorship/sessions')])` so all three HTTP requests travel in parallel instead of waiting one-by-one (cutting load wait time significantly).

**Q26. What happens if a user deletes `anvaya_token` manually in DevTools while staying on `/dashboard`?**
- **Flow & Answer:** Immediately on screen nothing breaks until the next API action (even `AppNavbar`'s 15-second notification poll!). As soon as any Axios request goes out without `Bearer`, `protect` returns `401` and `api.js` forces logout to `/login`.

**Q27. What happens if an API caller sends an AlumniProfile `_id` instead of a User `_id` to `POST /api/mentorship/request`?**
- **Flow & Answer:** `mentorship.controller.createRequest` performs a **dual lookup**: if `alumniId` matches a `User` with role `'alumni'`, it uses it; otherwise it checks `AlumniProfile.findById(alumniId)` and resolves `alumniProfile.user`. Thus both ID forms work reliably!

**Q28. What happens if a Student tries calling `PUT /api/mentorship/:id/status` using Postman to approve their own request?**
- **Flow & Answer:** Controller checks `request.alumni.toString() === req.user._id.toString()` (and role). Because the Student is not the target Alumnus, Express rejects the request (`403 Forbidden`), preserving approval integrity.

**Q29. What happens if an Alumnus tries to schedule a session on a request whose status is still `'pending'` or `'rejected'`?**
- **Flow & Answer:** `mentorship.controller.scheduleSession` requires `status === 'accepted'`. Attempting to schedule on pending/rejected records returns a `400` client error.

**Q30. What happens if an Alumnus enters a session duration of `5` minutes or `500` minutes?**
- **Flow & Answer:** Backend validates duration boundaries (`15` to `180` minutes) and rejects out-of-range durations cleanly with `400` instead of saving absurd session lengths.

**Q31. Why doesn't `User.findById(id)` return the hashed password by default?**
- **Flow & Answer:** `UserSchema` sets `select: false` on `password`, and `toSafeObject()` strips sensitive internals. Only `auth.controller.login` explicitly calls `.select('+password')` when verifying credentials.

**Q32. What happens when clicking the Bell icon (`AppNavbar.jsx`) and then clicking anywhere else on the screen?**
- **Flow & Answer:** A `document.addEventListener('mousedown', ...)` inside `useEffect` checks `!notifRef.current.contains(event.target)` using `useRef`, closing the dropdown cleanly and removing the listener on unmount.

**Q33. What happens when you mark one notification read vs. "Mark all read"?**
- **Flow & Answer:** Single click runs `PUT /api/notifications/:id/read` updating `{ _id: id, recipient: req.user._id }` (so you can't modify someone else's notifications!). Bulk action calls `PUT /api/notifications/read-all` resetting unread badge count to `0` immediately.

**Q34. What happens if an Alumnus sets `availableForMentorship: false` in their profile?**
- **Flow & Answer:** `recommendation.controller.js` queries `{ availableForMentorship: true }`, so that alumnus is immediately excluded from student recommendation rankings until they opt back in.

**Q35. Why did `DashboardPage.jsx` notice an `email update` text bug in older modals, and what actually happens on request submission?**
- **Flow & Answer:** In `AlumniDirectoryPage.jsx` line 517, success UI copy mentions receiving an email update, whereas the actual server uses no SMTP mailer — instead it inserts a persistent in-app `Notification` visible inside `AppNavbar`. Knowing and explaining this distinction shows total mastery of the codebase!

---

### Part C: Advanced & Engineering Edge Cases (Q36 – Q55)

**Q36. What happens if two students click "Request Mentorship" for the last free slot or one student double-clicks Submit rapidly?**
- **Flow & Answer:** On the frontend, modal submitting state disables the button during flight. On the backend, even if two concurrent POSTs arrive milliseconds apart, `createRequest` guards existing `'pending'/'accepted'` pairs and `{ student: 1, alumni: 1, status: 1 }` indexes accelerate lookup cleanly.

**Q37. What happens if someone injects HTML/JavaScript (`<script>alert(1)</script>`) into their Bio or Mentorship Topic?**
- **Flow & Answer:** First, React JSX automatically escapes `{request.message}` as plain text rather than running HTML (protecting against stored XSS because we never use `dangerouslySetInnerHTML`). Second, `helmet()` adds defensive HTTP security headers.

**Q38. What happens if an attacker sends NoSQL operator objects like `{ "email": { "$ne": "" } }` in login?**
- **Flow & Answer:** `express-validator` checks email formatting (`isEmail()`), and Mongoose Schema casts fields against string types, rejecting non-string objects before querying.

**Q39. Why does Vite proxy `/api` work on `localhost:5173`, and what happens if we deploy Frontend & Backend to two separate domains (e.g., Vercel + Render)?**
- **Flow & Answer:** `vite.config.js` proxy ONLY runs during local dev (`npm run dev`). When deployed separately, `/api/...` on Vercel would hit Vercel instead of Render unless we configure `VITE_API_BASE_URL` in `api.js` AND list the Vercel domain in Express `cors({ origin: ... })`.

**Q40. What happens if `JWT_SECRET` in `server/.env` is changed while students are currently logged in?**
- **Flow & Answer:** Every existing JWT signed by the old secret immediately fails signature verification (`jwt.verify` throws `JsonWebTokenError: invalid signature`), logging all users out cleanly on their next API request.

**Q41. Why did you choose `12` salt rounds in `User.js` instead of `4` or `18`?**
- **Flow & Answer:** `bcrypt` cost scales exponentially ($2^{rounds}$). Round `12` takes roughly ~250–350ms — barely noticeable during a single login/register click, yet makes billion-guess brute-force attacks computationally impractical. `18` would lock the Node event loop for seconds per login!

**Q42. Why doesn't ANVAYA return alumni `email` addresses in `/api/recommendations/alumni`?**
- **Flow & Answer:** `recommendation.controller.js` runs `.populate('user', '_id name avatar role')` deliberately omitting `email` for mentor privacy until mentorship connects through ANVAYA.

**Q43. What happens if a Student types `"AI"` or `"ML"` inside free-text `careerGoals` vs. inside the `skills` array?**
- **Flow & Answer:** Inside `toTokens()` (`recommendation.controller.js`), array skills (`skills[]`) keep lowercased items as phrases, whereas free-text fields (`careerGoals`, `branch`) filter out words with `length <= 2` (`s.length > 2`). Therefore `"AI"` matches cleanly in `skills[]`, while writing `"Artificial Intelligence"` in `careerGoals` matches even better! *(Great code-deep answer if asked about recommendation edge cases!)*

**Q44. Why does `countMatches()` check `length >= 4` word overlap (`aw.includes(bw)`) instead of exact `===` equality?**
- **Flow & Answer:** Real profiles aren't standardized strings: a student might write `"Software Engineering"` in branch while an alumnus writes `"Senior Software Engineer"` in designation. Prefix/substring overlap (`"engineering".includes("engineer")`) captures that match without heavy NLP libraries.

**Q45. What happens if `Alumni` search text in `AlumniDirectoryPage` contains regex symbols like `C++`?**
- **Flow & Answer:** Special regex characters (`+`) must be escaped before passing into MongoDB `$regex` or `new RegExp(...)`, otherwise regex compilation throws an invalid quantifier error (`SyntaxError`). Handling safe regex escaping/text search avoids crashes on skills like `C++` or `.NET`.

**Q46. Why does ANVAYA use `15-second` HTTP polling for notifications instead of WebSockets (`Socket.io`)?**
- **Flow & Answer:** For low-frequency workflow events (mentorship request/accept/schedule), simple REST polling works reliably behind all proxies, requires zero persistent stateful socket memory, and is trivial to upgrade to `Socket.io` later if live chat is added.

**Q47. Why embed `session` inside `MentorshipRequest` instead of creating a 6th `sessions` collection?**
- **Flow & Answer:** In ANVAYA, every scheduled mentorship session maps 1-to-1 to an accepted `MentorshipRequest`. Embedding avoids extra `.populate()` joins when loading Dashboard tabs and Upcoming Sessions. Moving to a `Session` collection would only be needed for recurring multi-session calendars.

**Q48. Why would `POST /api/profile/seed-alumni` be dangerous if left public in a live university production server?**
- **Flow & Answer:** Any anonymous visitor could trigger seeding of test mentor accounts! In real deployment, it should be disabled in `NODE_ENV === 'production'` or locked behind `protect` + `authorize('admin')`.

**Q49. Why is `AuthContext` placed *outside* `<BrowserRouter>` in `App.jsx`?**
- **Flow & Answer:** Any component inside `<BrowserRouter>` — including `<ProtectedRoute>` and all pages — can consume `useAuth()`. Conversely, because `AuthProvider` sits above `<BrowserRouter>`, auth helper hooks avoid depending directly on router hooks, keeping login/register API clean and returning promises that pages use to call `navigate()`.

**Q50. Why are `server/.env` and `node_modules/` excluded from Git repositories?**
- **Flow & Answer:** `server/.env` holds secret database passwords (`MONGODB_URI`) and signing keys (`JWT_SECRET`) that must never leak publicly on GitHub; `node_modules/` contains thousands of downloadable packages rebuilt cleanly via `npm install` from `package.json`.

**Q51. What happens when running `npm run build` (`vite build`) vs `npm run dev`?**
- **Flow & Answer:** `npm run dev` launches Vite's live dev server with Hot Module Replacement and `/api` proxy on port `5173`. `npm run build` compiles, tree-shakes, and minifies all 2,000+ modules into static HTML/CSS/JS bundles inside `client/dist/` ready for fast CDN/Nginx hosting.

**Q52. What happens if `client` renders a huge `DashboardPage.jsx` (`1,184` lines) — is there any code maintainability risk?**
- **Flow & Answer:** *(Honest self-critique examiners love!)* While functionally complete, placing Student recommendations, Alumni request queues, Schedule modals, and Upcoming Sessions into one `1,184`-line component increases merge conflicts; refactoring into subcomponents (`StudentDashboardView.jsx`, `AlumniDashboardView.jsx`, `ScheduleSessionModal.jsx`) would improve maintainability cleanly.

**Q53. What happens if someone changes `User.role` directly in MongoDB Compass while the user already holds an active JWT?**
- **Flow & Answer:** Because `auth.middleware.js` (`protect`) loads the **fresh user record from MongoDB** (`User.findById(decoded.id)`) using the ID inside the JWT rather than trusting stale client data, the very next request immediately sees the updated `role`!

**Q54. What happens if both `StudentProfile` and `AlumniProfile` documents are deleted manually from Atlas while the `User` still exists?**
- **Flow & Answer:** For students, `GET /api/profile/me` checks if `StudentProfile` is missing and gracefully auto-creates a blank profile! Mentorship stats handle missing profile rows via safe fallbacks (returning base `30%`).

**Q55. How did `npm test` (`testPhase6Regression.js`) verify ANVAYA without manual clicking?**
- **Flow & Answer:** Running `npm test` in `server/` executes `testPhase6Regression.js`, running **27 automated assertions** covering health check, role registration/login, protected routes, recommendation filtering/tier scoring, mentorship request duplicate/self/length guards, accept/schedule notifications, and profile strength calculation!

---

## 13. Frontend Developer Special Questions & Complete 13-Category Viva Question Bank

### Part A: Frontend Developer Role-Specific Questions (Section 13 of Master Prompt)

**Q1. What was your exact role and what did you build personally in ANVAYA?**
> *"I worked as the **Frontend Developer**. Using **React 19**, **Vite 8**, **React Router DOM 7**, **Axios**, **Lucide Icons**, and **Vanilla CSS3**, I designed and implemented all user interfaces across `client/src/`: public Landing (`LandingPage.jsx`), Authentication (`LoginPage.jsx`, `RegisterPage.jsx`), centralized state & Axios interceptors (`AuthContext.jsx`, `services/api.js`), role-aware navigation & 15s live notification dropdown (`AppNavbar.jsx`), route protection (`ProtectedRoute.jsx`), unified Student/Alumni profile editor (`StudentProfilePage.jsx`), searchable Alumni Directory + Request modal (`AlumniDirectoryPage.jsx`), and the dual-role `DashboardPage.jsx` with match tier cards and session scheduling modals."*

**Q2. Why did you choose React + Vite instead of plain HTML/CSS/JS or Create React App?**
> *"ANVAYA is an interactive Single Page Application with shared auth state, role-switched dashboards, multi-filter pagination, modals, and live notification polling. React's component architecture and virtual DOM keep complex state updates clean, while Vite provides instant ES-module hot reloading (`npm run dev`), built-in `/api` proxying to port `5000`, and fast Rollup production bundling."*

**Q3. Why did you use Vanilla CSS3 instead of Tailwind CSS or Material UI?**
> *"Zero extra UI-framework overhead! Using CSS custom properties in `index.css` plus page-scoped CSS modules (`DashboardPage.css`, `AlumniDirectoryPage.css`, `AuthPages.css`, `AppNavbar.css`) kept bundle size lean and gave us full responsive Flexbox/Grid control across desktop and mobile without library version lock-in."*

**Q4. How did you handle global state, forms, loading spinners, and API error messages cleanly?**
- **Auth State (`AuthContext.jsx`):** Single source of truth holding `user`, `loading`, and `error` exposed via `useAuth()`.
- **Forms:** Controlled inputs (`value={formData.email}` + `onChange`) with client-side validation helpers (`validate()` checking email regex, password length `>= 6`, and confirm password match) before sending requests.
- **Loading States:** `ProtectedRoute` waits for `loading` using Lucide `<Loader2 />`; `DashboardPage` shows loading UI during parallel `Promise.all(...)` fetches and disables modal submit buttons during network flight.
- **Error Banners & Empty States:** Every API block uses `try/catch/finally` displaying user-friendly alert boxes and tailored empty states (e.g., `"General Discovery"` fallback or `"No mentorship requests yet"`).

**Q5. How does `DashboardPage.jsx` coordinate both Student and Alumni views?**
> *"It checks `const isAlumni = user?.role === 'alumni'`. Students receive KPI stats, Recommendation (`GET /api/recommendations/alumni?limit=6`) + General Discovery cards linking to `/alumni` with `highlightAlumniUserId` state, Outgoing Requests, and Scheduled Sessions. Alumni see incoming Pending/Accepted/Declined tabs, Accept/Decline response modals, Schedule Session modal (`#sess-date`, `#sess-time`, `duration`, `mode`, `#sess-location`, `#sess-notes`), and Upcoming Sessions — while Alumni Directory access is hidden for alumni in both `AppNavbar` and `ProtectedRoute`."*

**Q6. What bugs or UX issues did you fix as Frontend Developer, and what improvements would you do next?**
- **Bugs/Design Flaws Solved:**
  1. Removed Alumni Directory visibility & request-sending flow from Alumni accounts (`AppNavbar.jsx` + `ProtectedRoute.jsx`) because mentors receive requests rather than requesting peers.
  2. Added `highlightAlumniUserId` Router state forwarding so clicking a Dashboard recommendation jumps directly to and highlights that mentor in `/alumni`.
  3. Added page reset on search/filter change so filtering from Page 2+ doesn't show false empty results.
  4. Implemented `clearInterval` and `document.removeEventListener` cleanups inside `AppNavbar.jsx` to prevent timer leaks.
- **Honest Improvements Noted for Next Version:**
  1. Refactor the `1,184`-line `DashboardPage.jsx` into focused child components (`StudentDashboard.jsx`, `AlumniDashboard.jsx`, `ScheduleModal.jsx`).
  2. Fix leftover copy mismatches in UI text (`AlumniDirectoryPage.jsx` `"email update"` note → `"in-app notification"`, `RegisterPage.jsx` JSDoc salt-round comment `10` → `12`, and `LandingPage.jsx` static showcase cards for planned Jobs/Resources/Events).

---

### Part B: Complete Technical Viva Question Bank (All 13 Categories)

#### Category 1: Project Introduction & Domain Understanding
1. **Why name the project ANVAYA?** — *Anvaya* (Sanskrit) means meaningful connection, lineage, and alignment — fitting a structured campus bridge connecting juniors (Students) with experienced seniors (Alumni Mentors).
2. **Who are the users and roles defined in code?** — `'student'` and `'alumni'` actively used across auth/dashboards, with `'admin'` reserved in schemas and route guards (`ProtectedRoute`, `User.js`).
3. **Why is ANVAYA better than LinkedIn or WhatsApp groups?** — Campus-verified domain focus, zero cold-DM noise, transparent `40/30/20/10` matching reasons, tracked request lifecycle (`pending → accepted → scheduled`), and persistent notifications in one hub.
4. **What features in older drafts are NOT actually implemented yet?** — Real-time chat, live video calls, email SMTP sending, job portal CRUD, events calendar, admin analytics panel, and TF-IDF ML models.

#### Category 2: Software Engineering & SDLC
5. **Which development model did your team follow?** — Incremental / Iterative phased development (`phase1_report.md` through `phase6_report.md` covering setup, auth, profiles, directory/requests, recommendations, and regression verification).
6. **How did you split Frontend, Backend, and Database responsibilities?** — Frontend (`client/` SPA + UX + Axios), Backend (`server/` REST API + JWT + recommendation math), Database (Mongoose schemas + Atlas indexes). Both teams agreed early on JSON API contracts and status codes (`200/201/400/401/403/404/409`).
7. **Why separate `src/routes/`, `src/controllers/`, and `src/models/`?** — **Separation of Concerns (MVC-inspired layered architecture)**: Routes map URLs & middleware, Controllers handle business logic, Models define data schemas — making debugging and testing clean.

#### Category 3: HTML, CSS, JavaScript Fundamentals
8. **Why does `client/index.html` only have `<div id="root"></div>`?** — Because ANVAYA is a **Single Page Application (SPA)**: `src/main.jsx` dynamically injects and updates components inside `#root` without full browser page reloads.
9. **What is the difference between `let`, `const`, `==` vs `===`, and `async/await`?** — `const` prevents reassignment (default for React hooks/API calls), `===` checks strict value + type equality (unlike loose `==`), and `async/await` waits cleanly for asynchronous `Promise` results like `api.get(...)`.
10. **What are Array `.map()` and `.filter()` used for in ANVAYA?** — `.map()` renders mentor recommendation cards and skill tags in JSX; `.filter()` strips empty tokens in skills arrays or separates pending vs accepted requests on Dashboard tabs.

#### Category 4: React & Frontend Development
11. **What is Virtual DOM and JSX?** — JSX lets us write HTML-like syntax inside `.jsx` JS functions (`React 19`). Virtual DOM computes minimal DOM diffs so only changed badges/cards re-render instead of redrawing the entire page.
12. **Explain Props vs State (`useState`).** — Props pass data down from parent to child cleanly (read-only); `useState` stores mutable local component memory (e.g., `formData`, `activeTab`, `searchTerm`).
13. **Explain the 5 main React hooks used in ANVAYA.** — `useState` (UI/form state), `useEffect` (fetching `/health`, `/auth/me`, Dashboard `Promise.all`, `15s` notification polling), `useContext` (`useAuth` consuming `AuthContext`), `useRef` (`notifRef` outside click & `highlightCardRef`), and `useCallback` (memoized `loadUser` / `fetchAlumni`).
14. **Why is `<BrowserRouter>` + `useNavigate()` better than `window.location.href`?** — React Router swaps views in JS memory instantly without wiping React context or refetching `index.html`. (`services/api.js` only falls back to hard redirect on `401` outside React component trees.)

#### Category 5: Node.js & Express.js Backend
15. **Why is Node.js single-threaded yet scalable for I/O APIs like ANVAYA?** — Its non-blocking **Event Loop** offloads slow MongoDB network queries cleanly so other incoming requests are never blocked waiting.
16. **Explain `app.use(...)` middleware order in `server/src/app.js`.** — Security (`helmet`), cross-origin (`cors`), logging (`morgan`), body parsing (`express.json`), feature routers (`/api/auth`, etc.), 404 fallback, and final 4-parameter global error handler (`(err, req, res, next)`).

#### Category 6: REST APIs, HTTP & JSON
17. **Compare `GET`, `POST`, and `PUT` in ANVAYA.** — `GET` retrieves safely (`/api/profile/alumni`, `/api/recommendations/alumni`); `POST` creates new data or actions (`/register`, `/request`, `/schedule`); `PUT` updates existing state (`/profile/me`, `/status`, `/notifications/:id/read`).
18. **Compare `401 Unauthorized` vs `403 Forbidden`.** — `401` = Not validly logged in (missing/wrong/expired JWT). `403` = Logged in validly, but lacking role/ownership permission (e.g., an Alumnus hitting a student-only recommendation endpoint).

#### Category 7: MongoDB & Mongoose Database
19. **Why use NoSQL MongoDB instead of MySQL for ANVAYA?** — Dynamic student/alumni arrays (`skills[]`, `interests[]`, `expertise[]`), embedded `session` subdocuments inside `MentorshipRequest`, and smooth JSON serialization directly between React, Express, and Atlas (`dbName: 'anvaya'`).
20. **What does `.populate('user', '_id name avatar role')` do?** — Replaces the stored `ObjectId` foreign reference with selected user fields from `users`, automatically leaving out `password` and even omitting `email` in public/recommendation endpoints.
21. **How are indexes used for performance?** — Unique index on `User.email` (`studentprofiles.user`, `alumniprofiles.user`), compound text index on `AlumniProfile` fields (`company`, `designation`, `skills`, `expertise`, `bio`), compound index `{ student, alumni, status }` on `MentorshipRequest`, and `recipient`/`isRead` indexes on `Notification`.

#### Category 8: Authentication, Authorization & Security
22. **Why store passwords hashed with `bcryptjs` (`12` rounds) and `select: false`?** — One-way salted hashing protects real passwords even if DB dumps leak; `select: false` stops developer bugs from accidentally returning password hashes in `GET` APIs.
23. **Walk through JWT (`jwt.sign` + `jwt.verify`) concisely.** — Login signs `{ id }` using `JWT_SECRET` for `7d`; browser sends `Authorization: Bearer <token>` via `api.js` interceptor; `protect` middleware verifies signature and fetches live `req.user` from MongoDB.
24. **Where are secrets kept?** — In `server/.env` (`MONGODB_URI`, `JWT_SECRET`, `PORT`) loaded via `dotenv`, never committed to source control.

#### Category 9: Recommendation Engine & Algorithms
25. **State the exact weights of ANVAYA's recommendation algorithm.** — **40% Skills + 30% Interests↔Expertise + 20% Career Goals↔Expertise + 10% Branch Relevance** (max `100`, integer rounded, sorted descending).
26. **Why deterministic weighted matching instead of TF-IDF ML?** — Transparent explainable `reasons[]` pills on cards, priority weighting of skills (`40%`), zero cold-start training data requirement, and fast sub-second execution on small/medium campus pools.
27. **How does `discoveryData` help empty profiles?** — Candidates with `score === 0` are excluded from scored matches and up to `3` mentors are surfaced under **`General Discovery`**.

#### Category 10: System Architecture & Data Flow
28. **Trace the 8 layers of a Dashboard recommendation load.** — User opens `/dashboard` → React `DashboardPage` `useEffect` → `services/api.js` attaches JWT → Vite `/api` proxy forwards to `:5000` → Express runs `protect` + `authorize('student')` → `recommendation.controller` loads `StudentProfile` & `AlumniProfile` from MongoDB Atlas (`anvaya`) → scores & splits `data`/`discoveryData` → JSON returns to React `setState` updating cards.

#### Category 11: Error Handling, Testing & Debugging
29. **How is ANVAYA tested right now?** — Verified with backend regression script `server/src/scripts/testPhase6Regression.js` (`npm test` passing 27 assertions), score diagnostic script (`diagnoseScores.js`), earlier phase scripts (`testPhase3..5`), `oxlint` frontend linter (`npm run lint`), and `vite build` (`npm run build`).
30. **How do you debug an API error in Viva?** — Open Chrome DevTools **Network** tab (`Fetch/XHR`), inspect exact URL, Request `Authorization` header, HTTP status code (`400/401/403/500`), Response JSON `message`, and cross-check Express terminal `morgan` logs.

#### Category 12: Deployment, Environment Variables & Scalability
31. **What must change to deploy ANVAYA on Render/Vercel?** — Build React (`npm run build`) → point frontend `api.js` base URL via `VITE_API_BASE_URL` to live backend URL (since Vite dev proxy doesn't exist in production) → restrict `cors({ origin })` → remove/lock public `/seed-alumni` → secure Atlas IP/network access & strong `JWT_SECRET`.
32. **What bottlenecks appear if 50,000 alumni register later?** — Loading all `AlumniProfile` documents in memory for recommendation scoring would slow down; scaling fix is MongoDB tag pre-filtering (`$in`), caching top recommendations, and paginated/background ranking jobs.

#### Category 13: Project Limitations & Future Scope
33. **Summarize ANVAYA's main current limitations honestly.** — Fixed manual rule weights (not feedback-tuned ML), in-app notifications via `15s` HTTP polling (no email SMTP or WebSocket real-time push), no integrated live chat/video SDK inside app (external URLs like Google Meet stored in `locationDetails`), no standalone admin UI portal, and monolithic `DashboardPage.jsx`.
34. **What are the top future upgrades?** — Split `DashboardPage` subcomponents, NodeMailer/Resend email notifications, Socket.io real-time messaging + notifications, hybrid TF-IDF/embedding mentor semantic matching, mentor rating/feedback loop adjusting scores, and Admin verification dashboard for alumni accounts.

---

## Quick Interactive Viva Practice Mode (Ready Whenever You Are!)

Want to practice like a real University Examiner? Tell me in chat:
- **`Start Mock Viva`** — I will ask **one viva question at a time** (starting from Frontend & Overview up to Architecture & Recommendations), evaluate your spoken reply honestly, fix any weak phrasing, and give you a **crisp 2-line answer** until you score 10/10!
- **`Quiz me on [Topic]`** (e.g., *Auth*, *Recommendations*, *DashboardPage*, *MongoDB*) — Rapid-fire examiner drill on that exact area.
