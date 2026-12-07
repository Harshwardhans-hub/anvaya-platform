const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { uploadResume, handleUpload } = require('../middleware/upload.middleware');
const {
  getOpportunities,
  createOpportunity,
  applyToOpportunity,
  deleteOpportunity,
} = require('../controllers/opportunity.controller');

router.use(protect);

router.get('/', getOpportunities);
router.post('/', authorize('alumni', 'admin'), createOpportunity);
router.post(
  '/:id/apply',
  authorize('student'),
  handleUpload(uploadResume.single('resume')),
  applyToOpportunity
);
router.delete('/:id', authorize('alumni', 'admin'), deleteOpportunity);

module.exports = router;
