const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getAdminStats,
  getUsers,
  verifyUserAccount,
  getAllModerationContent,
  moderateContent,
  getAdminRecommendations,
  reviewRecommendation,
  getAuditLogs,
} = require('../controllers/admin.controller');

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id/verify', verifyUserAccount);
router.get('/content', getAllModerationContent);
router.put('/content/:kind/:id', moderateContent);
router.get('/recommendations', getAdminRecommendations);
router.put('/recommendations/:id', reviewRecommendation);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
