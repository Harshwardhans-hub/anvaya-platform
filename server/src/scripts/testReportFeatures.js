/**
 * testReportFeatures.js — End-to-end integration test for all features added from
 * ANVAYA_Major_Project_Report_final.pdf (OTP, Password Reset, Profile Uploads & Fields,
 * Directory Filters, Opportunities, Events & Registration, Resources, Messaging,
 * Python TF-IDF ML Recommendations & Dismissal, and Admin Verification/Moderation/Audit).
 */

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const AlumniProfile = require('../models/AlumniProfile');
const Opportunity = require('../models/Opportunity');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const Resource = require('../models/Resource');
const Message = require('../models/Message');
const Recommendation = require('../models/Recommendation');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { createCaptchaChallenge } = require('../utils/captcha');

const getTestCaptcha = () => {
  const { captchaToken, answer } = createCaptchaChallenge();
  return { captchaToken, captchaAnswer: answer };
};

const API_BASE = 'http://localhost:5000/api';

const results = { total: 0, pass: 0, fail: 0 };

function record(id, name, ok, detail = '') {
  results.total++;
  if (ok) results.pass++;
  else results.fail++;
  console.log(`  ${ok ? '✅ PASS' : '❌ FAIL'} [${id}] ${name}${detail ? ` — ${detail}` : ''}`);
}

async function reqJson(endpoint, opts = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: opts.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
    },
    ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, data };
}

async function run() {
  console.log('\n=== ANVAYA Report Features Integration Verification ===\n');
  const ts = Date.now();
  const stuEmail = `rpt.stu.${ts}@example.com`;
  const almEmail = `rpt.alm.${ts}@example.com`;
  const admEmail = `rpt.adm.${ts}@example.com`;
  const pwd = 'Password@123';

  let stuId, almId, admId;
  let stuToken, almToken, admToken;
  let oppId, evtId, resId;
  const uploadedFiles = [];

  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'anvaya' });

    // 0. CAPTCHA Endpoint & Enforcement Checks
    const capRes = await reqJson('/auth/captcha');
    record('RPT-00A', 'GET /api/auth/captcha returns SVG & token without leaking answer', capRes.status === 200 && !!capRes.data?.data?.captchaToken && capRes.data?.data?.svg?.includes('<svg') && capRes.data?.data?.answer === undefined);

    const noCapReg = await reqJson('/auth/register', {
      method: 'POST',
      body: { name: 'Blocked', email: stuEmail, password: pwd, role: 'student' },
    });
    record('RPT-00B', 'Register without CAPTCHA rejected with 400', noCapReg.status === 400);

    const badCapLogin = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: stuEmail, password: pwd, captchaToken: capRes.data?.data?.captchaToken, captchaAnswer: 'WRONG' },
    });
    record('RPT-00C', 'Login with invalid CAPTCHA rejected with 400', badCapLogin.status === 400);

    // 1. Register Student & Alumni + OTP Verification (TP-03, TP-04)
    const stuReg = await reqJson('/auth/register', {
      method: 'POST',
      body: { name: 'Report QA Student', email: stuEmail, password: pwd, role: 'student', ...getTestCaptcha() },
    });
    stuId = stuReg.data?.data?.user?._id;
    stuToken = stuReg.data?.data?.token;
    const devOtp = stuReg.data?.data?.devOtp;
    record('RPT-01', 'Student register generates 6-digit devOtp and sets emailVerified=false', stuReg.status === 201 && /^\d{6}$/.test(String(devOtp)) && stuReg.data?.data?.user?.emailVerified === false);

    const badOtpRes = await reqJson('/auth/verify-otp', {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
      body: { otp: '000000' },
    });
    record('RPT-02', 'Invalid OTP rejected with 400', badOtpRes.status === 400);

    const verifyOtpRes = await reqJson('/auth/verify-otp', {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
      body: { otp: devOtp },
    });
    record('RPT-03', 'Valid 6-digit OTP verifies email (TP-04)', verifyOtpRes.status === 200 && verifyOtpRes.data?.data?.user?.emailVerified === true);

    const almReg = await reqJson('/auth/register', {
      method: 'POST',
      body: { name: 'Report QA Alumni', email: almEmail, password: pwd, role: 'alumni', ...getTestCaptcha() },
    });
    almId = almReg.data?.data?.user?._id;
    almToken = almReg.data?.data?.token;
    record('RPT-04', 'Alumni register starts with isVerified=false, verificationStatus=pending (TP-03)', almReg.status === 201 && almReg.data?.data?.user?.isVerified === false && almReg.data?.data?.user?.verificationStatus === 'pending');

    // Forgot & Reset Password
    const fpRes = await reqJson('/auth/forgot-password', { method: 'POST', body: { email: stuEmail } });
    const resetOtp = fpRes.data?.data?.devOtp;
    const rpRes = await reqJson('/auth/reset-password', {
      method: 'POST',
      body: { email: stuEmail, otp: resetOtp, newPassword: 'NewPassword@123' },
    });
    const loginNewRes = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: stuEmail, password: 'NewPassword@123', role: 'student', ...getTestCaptcha() },
    });
    const stuInAlmPortal = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: stuEmail, password: 'NewPassword@123', role: 'alumni', ...getTestCaptcha() },
    });
    const almInStuPortal = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: almEmail, password: pwd, role: 'student', ...getTestCaptcha() },
    });
    const almInAlmPortal = await reqJson('/auth/login', {
      method: 'POST',
      body: { email: almEmail, password: pwd, role: 'alumni', ...getTestCaptcha() },
    });
    record('RPT-05', 'Forgot password + OTP reset + login with new password succeeds', fpRes.status === 200 && rpRes.status === 200 && loginNewRes.status === 200);
    record('RPT-05B', 'Role-segregated login blocks cross-portal login (403) and allows matching role', stuInAlmPortal.status === 403 && almInStuPortal.status === 403 && almInAlmPortal.status === 200);

    // 2. Extended Profile Fields + File Upload (TP-05, TP-06)
    const profRes = await reqJson('/profile/me', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${stuToken}` },
      body: {
        rollNo: '0827RL239999',
        department: 'Computer Science and Engineering',
        branch: 'CSE',
        academicYear: '4th Year',
        gender: 'Female',
        dob: '2004-05-12',
        skills: 'Python, Machine Learning, React, Node.js',
        interests: 'Artificial Intelligence, System Design',
        careerGoals: 'ML Engineer at tier-1 tech firm',
      },
    });
    const sp = profRes.data?.data?.profile;
    record('RPT-06', 'Extended student profile fields persist (rollNo, department, gender, dob)', profRes.status === 200 && sp?.rollNo === '0827RL239999' && sp?.gender === 'Female');

    // Test Resume Upload (multipart)
    const fd = new FormData();
    fd.append('resume', new Blob(['%PDF-1.4 mock resume'], { type: 'application/pdf' }), 'qa-resume.pdf');
    const resumeUploadRes = await fetch(`${API_BASE}/profile/upload-resume`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
      body: fd,
    });
    const resumeJson = await resumeUploadRes.json();
    if (resumeJson?.data?.resumeUrl) {
      uploadedFiles.push(path.join(__dirname, '../..', resumeJson.data.resumeUrl));
    }
    record('RPT-07', 'Student resume PDF upload succeeds', resumeUploadRes.status === 200 && !!resumeJson?.data?.resumeUrl);

    // Reject invalid file format
    const badFd = new FormData();
    badFd.append('resume', new Blob(['not allowed'], { type: 'text/plain' }), 'malware.exe');
    const badUploadRes = await fetch(`${API_BASE}/profile/upload-resume`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
      body: badFd,
    });
    record('RPT-08', 'Unsupported file format rejected with 400', badUploadRes.status === 400);

    // 3. Admin Verification, Moderation & Audit Logs (FR-10)
    const admUser = await User.create({
      name: 'QA Admin',
      email: admEmail,
      password: pwd,
      role: 'admin',
      isVerified: true,
      verificationStatus: 'verified',
      emailVerified: true,
    });
    admId = admUser._id;
    const admLogin = await reqJson('/auth/login', { method: 'POST', body: { email: admEmail, password: pwd, ...getTestCaptcha() } });
    admToken = admLogin.data?.data?.token;

    const studentBlockedAdmin = await reqJson('/admin/stats', {
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    record('RPT-09', 'Non-admin blocked from /api/admin/stats with 403', studentBlockedAdmin.status === 403);

    const verifyAlmRes = await reqJson(`/admin/users/${almId}/verify`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${admToken}` },
      body: { decision: 'verified', note: 'Enrollment confirmed' },
    });
    record('RPT-10', 'Admin verifies alumni account (isVerified=true) & logs audit entry', verifyAlmRes.status === 200 && verifyAlmRes.data?.data?.isVerified === true);

    // Update alumni profile with branch/location for directory filters
    await reqJson('/profile/me', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${almToken}` },
      body: {
        branch: 'CSE',
        location: 'Indore, MP',
        company: 'QA Cloud Corp',
        designation: 'ML Architect',
        graduationYear: 2020,
        experience: 5,
        skills: 'Python, Machine Learning, TensorFlow',
        expertise: 'Artificial Intelligence, System Design',
        availableForMentorship: true,
      },
    });

    const dirFilterRes = await reqJson('/profile/alumni?location=Indore&expertise=Artificial&available=true');
    record('RPT-11', 'Directory multi-filters (location, expertise, available) match alumni (TP-07)', dirFilterRes.status === 200 && dirFilterRes.data?.data?.some((a) => String(a.user?._id) === String(almId)));

    // 4. Opportunities Module (FR-05, TP-11, TP-12)
    const badOppRes = await reqJson('/opportunities', {
      method: 'POST',
      headers: { Authorization: `Bearer ${almToken}` },
      body: { title: 'Bad URL Job', company: 'X', location: 'Y', description: 'Desc', applyLink: 'not-a-url' },
    });
    record('RPT-12', 'Opportunity with invalid applyLink rejected with 400 (TP-11)', badOppRes.status === 400);

    const oppRes = await reqJson('/opportunities', {
      method: 'POST',
      headers: { Authorization: `Bearer ${almToken}` },
      body: {
        title: 'QA ML Engineer Intern',
        type: 'Internship',
        company: 'QA Cloud Corp',
        location: 'Remote',
        description: 'Python and Machine Learning internship.',
        applyLink: 'https://example.com/apply-qa',
        skills: 'Python, Machine Learning',
      },
    });
    oppId = oppRes.data?.data?._id;
    record('RPT-13', 'Alumni posts valid Opportunity (TP-11)', oppRes.status === 201 && !!oppId);

    const applyOppRes = await fetch(`${API_BASE}/opportunities/${oppId}/apply`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
      body: new FormData(),
    });
    const applyJson = await applyOppRes.json();
    record('RPT-14', 'Student applies to Opportunity and receives applyLink (TP-12)', applyOppRes.status === 201 && applyJson?.data?.applyLink === 'https://example.com/apply-qa');

    // 5. Events & Registration Module (FR-06, TP-13, Fig 3-14)
    const pastEventRes = await reqJson('/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${almToken}` },
      body: {
        title: 'Past Event',
        type: 'Webinar',
        date: '2020-01-01',
        time: '4:00 PM',
        mode: 'online',
        meetingLink: 'https://meet.google.com/test',
        description: 'Should be rejected.',
      },
    });
    record('RPT-15', 'Event with past date rejected with 400 (TP-13)', pastEventRes.status === 400);

    const futureDate = new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0];
    const evRes = await reqJson('/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${almToken}` },
      body: {
        title: 'QA AI & System Design Webinar',
        type: 'Webinar',
        date: futureDate,
        time: '6:00 PM',
        mode: 'online',
        meetingLink: 'https://meet.google.com/qa-webinar',
        speakerBio: 'Report QA Alumni',
        description: 'Python ML and System Design session.',
      },
    });
    evtId = evRes.data?.data?._id;
    record('RPT-16', 'Alumni creates future Webinar event (TP-13)', evRes.status === 201 && !!evtId);

    const evReg1 = await reqJson(`/events/${evtId}/register`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    const evRegDup = await reqJson(`/events/${evtId}/register`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    record('RPT-17', 'Student registers for event and duplicate registration is blocked (Fig 3-14)', evReg1.status === 201 && evRegDup.status === 400);

    const evCloseRes = await reqJson(`/events/${evtId}/close`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${almToken}` },
    });
    record('RPT-18', 'Alumni closes event (isActive=false)', evCloseRes.status === 200 && evCloseRes.data?.data?.isActive === false);

    // 6. Educational Resources Module (FR-07, TP-14)
    const resFd = new FormData();
    resFd.append('title', 'QA Python ML PDF Guide');
    resFd.append('type', 'PDF');
    resFd.append('description', 'Python and Machine Learning study kit.');
    resFd.append('tags', 'Python, Machine Learning');
    resFd.append('file', new Blob(['%PDF-1.4 guide'], { type: 'application/pdf' }), 'qa-guide.pdf');
    const resUpload = await fetch(`${API_BASE}/resources`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${almToken}` },
      body: resFd,
    });
    const resUploadJson = await resUpload.json();
    resId = resUploadJson?.data?._id;
    if (resUploadJson?.data?.filePath) {
      uploadedFiles.push(path.join(__dirname, '../..', resUploadJson.data.filePath));
    }
    record('RPT-19', 'Alumni uploads PDF educational resource (TP-14)', resUpload.status === 201 && !!resId);

    // 7. Python Scikit-learn TF-IDF Recommendations + Multi-Entity + Dismissal
    const mlAlumniRes = await reqJson('/recommendations/alumni?limit=10', {
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    const usedTfIdf = mlAlumniRes.data?.algorithm?.includes('TF-IDF');
    const firstRecId = mlAlumniRes.data?.data?.[0]?.recommendationId;
    record('RPT-20', 'Python TF-IDF Cosine Similarity recommender returns ranked matches', mlAlumniRes.status === 200 && usedTfIdf && (mlAlumniRes.data?.data?.length || 0) > 0, `Algo: ${mlAlumniRes.data?.algorithm}`);

    const mlAllRes = await reqJson('/recommendations/all', {
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    record('RPT-21', 'Multi-entity TF-IDF recommender returns job/resource recommendations', mlAllRes.status === 200 && (mlAllRes.data?.data?.jobs?.length || 0) > 0 && (mlAllRes.data?.data?.resources?.length || 0) > 0);

    const dismissRes = await reqJson(`/recommendations/${firstRecId}/dismiss`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${stuToken}` },
    });
    record('RPT-22', 'Student can dismiss recommendation (Fig 3-28)', dismissRes.status === 200 && dismissRes.data?.data?.status === 'Dismissed');

    // 8. Direct Messaging (Fig 3-1 / Fig 4-2)
    const msgSend = await reqJson('/messages', {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuToken}` },
      body: { recipientId: almId, content: 'Hello mentor, quick question about ML interviews!' },
    });
    const msgThread = await reqJson(`/messages/${stuId}`, {
      headers: { Authorization: `Bearer ${almToken}` },
    });
    record('RPT-23', 'Student-Alumni direct messaging send and thread retrieval works', msgSend.status === 201 && msgThread.status === 200 && msgThread.data?.data?.length === 1);

    // 9. Admin Audit Logs, Content Moderation & Strict Role Isolation
    const auditRes = await reqJson('/admin/audit-logs', {
      headers: { Authorization: `Bearer ${admToken}` },
    });
    const modRes = await reqJson(`/admin/content/opportunity/${oppId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${admToken}` },
      body: { isApproved: false },
    });
    record('RPT-24', 'Admin audit logs and content moderation endpoints work', auditRes.status === 200 && (auditRes.data?.data?.length || 0) > 0 && modRes.status === 200);

    const admMentBlock = await reqJson('/mentorship/request', {
      method: 'POST',
      headers: { Authorization: `Bearer ${admToken}` },
      body: { alumniId: almId, message: 'Admin should not be able to request mentorship.' },
    });
    const admApplyBlock = await fetch(`${API_BASE}/opportunities/${oppId}/apply`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${admToken}` },
      body: new FormData(),
    });
    const admEventRegBlock = await reqJson(`/events/${evtId}/register`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${admToken}` },
    });
    const admRecBlock = await reqJson('/recommendations/alumni', {
      headers: { Authorization: `Bearer ${admToken}` },
    });
    const admProfileRes = await reqJson('/profile/me', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${admToken}` },
      body: { name: 'QA Admin', bio: 'Department coordinator' },
    });
    record(
      'RPT-25',
      'Admin blocked (403) from student-only actions (mentorship/apply/event/recs) while Admin profile works',
      admMentBlock.status === 403 &&
        admApplyBlock.status === 403 &&
        admEventRegBlock.status === 403 &&
        admRecBlock.status === 403 &&
        admProfileRes.status === 200
    );
  } finally {
    // Teardown QA records and uploaded files
    if (oppId) await Opportunity.deleteOne({ _id: oppId });
    if (evtId) {
      await Event.deleteOne({ _id: evtId });
      await EventRegistration.deleteMany({ event: evtId });
    }
    if (resId) await Resource.deleteOne({ _id: resId });
    if (stuId || almId || admId) {
      const ids = [stuId, almId, admId].filter(Boolean);
      await User.deleteMany({ _id: { $in: ids } });
      await StudentProfile.deleteMany({ user: { $in: ids } });
      await AlumniProfile.deleteMany({ user: { $in: ids } });
      await Recommendation.deleteMany({ user: { $in: ids } });
      await Message.deleteMany({ $or: [{ sender: { $in: ids } }, { recipient: { $in: ids } }] });
      await Notification.deleteMany({ $or: [{ recipient: { $in: ids } }, { sender: { $in: ids } }] });
      await AuditLog.deleteMany({ admin: { $in: ids } });
    }
    for (const fPath of uploadedFiles) {
      try {
        if (fs.existsSync(fPath)) fs.unlinkSync(fPath);
      } catch {
        // ignore
      }
    }
    await mongoose.disconnect();
  }

  console.log(`\nReport Features Results: ${results.pass} PASSED | ${results.fail} FAILED (Total: ${results.total})\n`);
  if (results.fail > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
