const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getAlumniRecommendations,
  getAllEntityRecommendations,
  dismissRecommendation,
} = require('../controllers/recommendation.controller');

router.get('/alumni', protect, authorize('student'), getAlumniRecommendations);
router.get('/all', protect, authorize('student'), getAllEntityRecommendations);
router.put('/:id/dismiss', protect, authorize('student'), dismissRecommendation);

module.exports = router;
