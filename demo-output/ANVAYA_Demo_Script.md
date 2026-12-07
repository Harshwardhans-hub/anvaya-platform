# ANVAYA — Complete Project Demonstration Narration Script

**Project:** ANVAYA — An Intelligent Student–Alumni Networking and Mentorship Platform  
**Duration Target:** ~5 minutes (1920 × 1080, 30 FPS, H.264 MP4)  
**Narrator Style:** Professional academic demonstration  
**Security Note:** Fictional demo accounts only (`ananya.demo@anvaya.edu` and `kabir.demo@anvaya.edu`). No passwords, JWT tokens, or connection strings are exposed.

---

## Scene 1 — Opening Introduction (0:00–0:20)
**Visuals:** Opening title card (*ANVAYA — An Intelligent Student–Alumni Networking and Mentorship Platform; Connect. Learn. Grow Together.*), transitioning into the live landing page at `http://localhost:5173`.  
**Narration:**
> Welcome to ANVAYA — an Intelligent Student–Alumni Networking and Mentorship Platform. Connect. Learn. Grow Together. ANVAYA helps college students discover relevant alumni mentors, submit structured mentorship requests, schedule one-on-one guidance sessions, and receive personalized career advice from experienced graduates.

---

## Scene 2 — Login and Authentication (0:20–0:45)
**Visuals:** Navigate from the landing page to `/login`, enter fictional student credentials (password masked), sign in, and redirect to the Student Dashboard.  
**Narration:**
> Let us begin by opening the live application and signing in. On the login screen, we authenticate using a fictional student demonstration account, Ananya Deshmukh. Behind the scenes, Express validates credentials against bcrypt-hashed passwords in MongoDB Atlas and issues a signed JSON Web Token, enforcing strict role-based access control between student and alumni workspaces.

---

## Scene 3 — Student Dashboard (0:45–1:10)
**Visuals:** Student Dashboard overview showing the welcome banner, student academic info, Profile Strength bar, mentorship statistics cards, recommended mentors preview, and the notification bell.  
**Narration:**
> After authentication, the student lands on the Student Dashboard — the central hub for managing mentorship activities. Here, Ananya sees her academic profile summary and profile strength indicator, live mentorship statistics across outgoing, pending, approved, and booked sessions, personalized mentor recommendations below, and the real-time notification bell in the navigation bar.

---

## Scene 4 — Student Profile (1:10–1:30)
**Visuals:** Open `/profile`, inspect branch, academic year, technical skills, interests, bio, and career aspirations; enter edit mode, safely add `Cloud Architecture` to the fictional student account's skills, save, and verify persistence.  
**Narration:**
> Opening My Profile displays the student's academic branch, technical skills, learning interests, and career aspirations. Let us safely demonstrate updating this fictional test profile by adding Cloud Architecture to Ananya's skills and saving. Keeping this profile accurate is essential because these fields directly drive ANVAYA's recommendation scoring.

---

## Scene 5 — Alumni Directory (1:30–1:55)
**Visuals:** Open `/alumni`, demonstrate keyword search (`Google`), reset filters, filter by company (`Razorpay`), reset, and inspect verified alumni profile cards showing designation, company, batch, location, skills, and mentorship topics.  
**Narration:**
> Next, let us explore the Alumni Directory. Students can search mentors by keyword or filter dynamically by company, technical skill, and graduation year. Each verified alumni card clearly presents professional experience, graduation batch, location, technical skills, and mentorship topics — making it easy to evaluate mentors across leading technology organizations.

---

## Scene 6 — Intelligent Recommendation Engine (1:55–2:35)
**Visuals:** Return to Student Dashboard (`/dashboard`), display the *Recommended Mentors For You* section with ranked mentor cards, match percentages, and `"Why this match?"` explanations alongside the 40% / 30% / 20% / 10% weighting callout, followed by the *Explore More Alumni (General Discovery)* section for zero-score alumni.  
**Narration:**
> Returning to the dashboard, let us examine ANVAYA's Intelligent Recommendation Engine. Rather than using an opaque trained machine-learning model, ANVAYA uses a deterministic, explainable weighted algorithm scoring mentors out of one hundred points: forty percent for shared skills, thirty percent for interests aligned with alumni expertise, twenty percent for tokenized career goals, and ten percent for academic branch relevance. Each ranked card shows its match percentage and exact reasoning. Mentors with zero keyword overlap, such as Vikram Mehta, are cleanly isolated under General Discovery.

---

## Scene 7 — Connect and Mentorship Request (2:35–3:00)
**Visuals:** Click **Connect with Kabir** on the top recommended mentor card, verify navigation to `/alumni` with Kabir Malhotra's card scrolled into view, highlighted, and preselected in the mentorship request modal; enter a topic and introductory message using the fictional student account and submit to the controlled fictional alumni account.  
**Narration:**
> Let us click Connect with Kabir on our top recommended fictional mentor. ANVAYA navigates directly to the Alumni Directory, highlights Kabir Malhotra's profile card, and preselects him inside the mentorship request modal. After entering a discussion topic and introductory goal using our fictional student test account, we submit the request to this controlled fictional alumni account.

---

## Scene 8 — Alumni Dashboard (3:00–3:40)
**Visuals:** Log out of the student account, log in with the fictional alumni account (`kabir.demo@anvaya.edu`, password masked), inspect the Alumni Dashboard counters and incoming requests under *Pending Review*, pause to note both *Decline* and *Accept Request* actions, click *Accept Request*, and switch to the *Accepted* tab.  
**Narration:**
> Now let us log out and sign in using our controlled fictional alumni demonstration account, Kabir Malhotra. The Alumni Dashboard provides mentor-specific metrics and incoming requests under Pending Review. Here we see the test request just submitted by Ananya Deshmukh. Mentors can either decline with constructive feedback or accept the request. Clicking Accept Request updates the status in MongoDB, dispatches a notification to the student, and moves the request into the Accepted tab ready for scheduling.

---

## Scene 9 — Session Scheduling (3:40–4:10)
**Visuals:** Click **Schedule Session** on the accepted fictional test request, fill in a future test date (`2026-12-08`), time (`4:30 PM`), duration (`45 minutes`), online mode, meeting details, and preparation notes, confirm the session, verify visibility under *Upcoming Scheduled Mentorship Sessions* on the Alumni Dashboard, then log back in as Ananya Deshmukh and verify the same scheduled session on the Student Dashboard.  
**Narration:**
> From the Accepted tab, clicking Schedule Session opens the scheduling interface. Kabir selects a future date, time, forty-five minute duration, online mode, meeting details, and preparation notes, then confirms the session. The scheduled meeting immediately appears under Upcoming Scheduled Mentorship Sessions on the alumni dashboard. Logging back in as Ananya confirms that both the approved status and the exact same scheduled session card are synchronized on the student dashboard.

---

## Scene 10 — Notifications (4:10–4:30)
**Visuals:** On the Student Dashboard navigation bar, highlight the notification bell and unread counter (`2`), open the notification drawer to display the acceptance and scheduled session notifications, click one unread item to mark it as read, and reset remaining unread items cleanly.  
**Narration:**
> In the navigation bar, the notification bell displays an unread counter badge reflecting the two newly triggered events. Opening the notification drawer reveals alerts for both the mentorship acceptance and the scheduled session. Clicking an item marks it as read and updates the unread counter in real time.

---

## Scene 11 — Technical Architecture and Closing (4:30–5:00)
**Visuals:** Scroll to the dashboard's Technical Architecture Highlights panel, transition to the full-screen Architecture Summary card (`React + Vite → Node.js + Express → MongoDB Atlas + Mongoose`), and end on the Closing Title Card (*ANVAYA — Connecting Students with Experience. Building Better Career Connections. Thank you.*).  
**Narration:**
> To summarize the architecture, ANVAYA connects a React and Vite frontend to a Node.js and Express REST API backed by MongoDB Atlas and Mongoose. JSON Web Tokens protect authenticated endpoints, while the deterministic weighted recommendation engine transparently ranks relevant alumni mentors. ANVAYA — connecting students with experience and building better career connections. Thank you for watching.
