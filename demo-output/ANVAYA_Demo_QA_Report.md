# ANVAYA — Demonstration Video QA Report

**Project:** ANVAYA — An Intelligent Student–Alumni Networking and Mentorship Platform  
**Deliverables Directory:** `C:\Users\LENOVO\Music\major1\demo-output\`  
**Video File:** `ANVAYA_Demonstration.mp4`  
**Script File:** `ANVAYA_Demo_Script.md`  

---

## 1. Technical Media Verification

| Property | Specification | Observed Result (`ffprobe` / `ffmpeg`) | Status |
| :--- | :--- | :--- | :---: |
| **Container Format** | MP4 | `mov,mp4,m4a,3gp,3g2,mj2` (`+faststart`) | PASS |
| **Video Codec** | H.264 | `h264` (`High`, `yuv420p`) | PASS |
| **Resolution / Aspect** | 1920 × 1080 (16:9) | `1920 × 1080` | PASS |
| **Frame Rate** | 30 FPS | `r_frame_rate=30/1` (`avg_frame_rate=2221056/74069`) | PASS |
| **Duration** | 4–6 minutes | `289.457s` (**4m 49s**) | PASS |
| **File Size** | — | `47,476,798` bytes (~45.28 MB) | PASS |
| **Audio Codec / Channels** | Clear narration + BGM | `aac` (`LC`), `48000 Hz`, stereo (2 ch) | PASS |
| **Audio Loudness** | Balanced, non-clipping | `mean_volume: -18.8 dB`, `max_volume: -1.0 dB` | PASS |
| **Decode Integrity** | Full-stream playback | `ffmpeg -v error -f null -` completed with 0 errors | PASS |

---

## 2. Scene-by-Scene Demonstration Coverage

| Scene | Feature Demonstrated | Live Verification Notes | Status |
| :--- | :--- | :--- | :---: |
| **Scene 1** | Opening Introduction (0:00–0:20) | Rendered 1080p ANVAYA title card (*Connect. Learn. Grow Together.*) transitioning smoothly into live Landing Page (`http://localhost:5173`, `API Connected` indicator). | **PASS** |
| **Scene 2** | Login & Authentication (0:20–0:45) | Navigated to `/login`; authenticated fictional student `Ananya Deshmukh` (`ananya.demo@anvaya.edu`) with masked password input (`type="password"`). Verified redirect to Student Dashboard. | **PASS** |
| **Scene 3** | Student Dashboard (0:45–1:10) | Demonstrated welcome banner, academic summary (`Computer Science and Engineering (3rd Year)`), `Profile Strength 100%`, 4 mentorship counters, recommendations preview, and notification bell. | **PASS** |
| **Scene 4** | Student Profile (1:10–1:30) | Opened `/profile`; inspected branch, academic year, skills, interests, bio, and career aspirations. Entered Edit Mode on the fictional student account, added `Cloud Architecture`, clicked `Save Profile`, and observed `Profile updated successfully!` alert. | **PASS** |
| **Scene 5** | Alumni Directory (1:30–1:55) | Opened `/alumni` (`Showing 8 of 8 alumni mentors`); demonstrated keyword search (`Google` → `Priya Sharma`), `Reset`, company dropdown filter (`Razorpay` → `Arjun Nair`), `Reset`, and inspected alumni cards (company, designation, batch, location, skills, mentorship topics). *Note: Full alumni details are presented on directory cards and inside the Connect modal; no separate `/alumni/:id` UI route is implemented.* | **PASS** |
| **Scene 6** | Recommendation Engine (1:55–2:35) | Returned to `/dashboard`; showed ranked cards (`Kabir Malhotra 84%`, `Priya Sharma 54%`, `Arjun Nair 42%`, `Rohan Verma 32%`, `Test Alumni 18%`, `Sneha Reddy 10%`) with `"Why this match?"` explanations, right-margin `40% / 30% / 20% / 10%` deterministic scoring breakdown card, and `Explore More Alumni (General Discovery)` showing `Vikram Mehta` (`0%` keyword overlap). | **PASS** |
| **Scene 7** | Connect & Mentorship Request (2:35–3:00) | Clicked `Connect with Kabir`; verified navigation to `/alumni`, card highlight, and auto-open of preselected `Connect with Kabir Malhotra` modal. Submitted test request (`System Design & Backend Internship Guidance`) from fictional student to controlled fictional alumni account and verified `Mentorship Request Sent!` confirmation. | **PASS** |
| **Scene 8** | Alumni Dashboard (3:00–3:40) | Logged out; logged in as fictional alumni `Kabir Malhotra` (`kabir.demo@anvaya.edu`, password masked). Displayed alumni metrics (`Pending Requests: 1`) and `Incoming Mentorship Requests`. Highlighted `Decline` option and clicked `Accept Request`, verifying toast, updated counters (`Accepted Mentorships: 1`), and `Accepted` tab transition. | **PASS** |
| **Scene 9** | Session Scheduling (3:40–4:10) | Clicked `Schedule Session` on the accepted fictional test request; entered future date (`2026-12-08`), `4:30 PM`, `45 minutes`, `Online`, meeting link (`https://meet.google.com/anvaya-demo-session`), and prep notes; confirmed session. Verified `Upcoming Scheduled Mentorship Sessions` card on both Alumni Dashboard and (after re-login) Student Dashboard. | **PASS** |
| **Scene 10** | Notifications (4:10–4:30) | Verified red unread counter (`2`) on Student Dashboard notification bell; opened drawer showing `Mentorship Session Scheduled!` and `Mentorship Request Accepted!`; clicked an unread notification and `Mark all as read`, confirming unread badge cleared to `0`. | **PASS** |
| **Scene 11** | Architecture & Closing (4:30–5:00) | Showed live `Technical Architecture Highlights` panel, transitioned to the full-screen `React + Vite → Node.js + Express → MongoDB Atlas + Mongoose` summary card, and closed on the official ANVAYA Closing Title card. | **PASS** |

---

## 3. Blocked / Unimplemented Items & Notes

- **Dedicated Alumni Profile Sub-route:** No separate `/alumni/:id` view exists in `client/src/App.jsx`; alumni professional info, bio, skills, and expertise are shown on directory cards in `/alumni` and inside the `Connect with ...` modal. This was demonstrated accurately as implemented.
- **Decline Flow Execution:** In Scene 8, the `Decline` button was shown and explained verbally without rejecting the single test request so that the same fictional request could proceed to acceptance and live session scheduling in Scene 9.

---

## 4. Safety, Privacy & Non-Destructive Checks

- **Controlled Fictional Accounts Only:** All interactive mutations (profile edit, mentorship request submission, request acceptance, session scheduling, notification mark-as-read) used only newly created fictional demo accounts (`ananya.demo@anvaya.edu` and `kabir.demo@anvaya.edu`).
- **Existing Users Preserved:** Database inspection before and after recording confirmed all 12 pre-existing user records and all 5 pre-existing mentorship requests remained completely untouched.
- **No Secrets Exposed:** Passwords remained masked (`type="password"`) on all login screens; no JWTs, `.env` secrets, MongoDB URIs, browser DevTools, extra tabs, or desktop windows appeared in the recording.
- **Zero Source Modifications:** Neither `client/` nor `server/` application source files were modified for the demonstration.

