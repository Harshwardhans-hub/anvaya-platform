const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  uploadResume,
  uploadAvatar,
  handleUpload,
} = require('../middleware/upload.middleware');
const {
  getMyProfile,
  updateMyProfile,
  getAlumniDirectory,
  getAlumniById,
  seedAlumni,
  uploadMyResume,
  uploadMyAvatar,
} = require('../controllers/profile.controller');

/**
 * Profile Routes
 *
 * /api/profile/me            GET  -> Get current user's profile (student/alumni) [Protected]
 * /api/profile/me            PUT  -> Update current user's profile [Protected]
 * /api/profile/upload-resume POST -> Upload resume file (<=10MB) [Protected]
 * /api/profile/upload-avatar POST -> Upload profile photo (<=5MB) [Protected]
 * /api/profile/alumni        GET  -> Search & filter alumni directory with pagination
 * /api/profile/alumni/:id    GET  -> Get specific alumni profile details
 * /api/profile/seed-alumni   POST -> Seed demo alumni accounts safely
 */

router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.post('/upload-resume', protect, handleUpload(uploadResume.single('resume')), uploadMyResume);
router.post('/upload-avatar', protect, handleUpload(uploadAvatar.single('avatar')), uploadMyAvatar);
router.get('/alumni', getAlumniDirectory);
router.get('/alumni/:id', getAlumniById);
router.post('/seed-alumni', seedAlumni);

module.exports = router;
