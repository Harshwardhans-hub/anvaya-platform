const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getEvents,
  createEvent,
  closeEvent,
  registerForEvent,
  cancelEventRegistration,
  getMyRegistrations,
} = require('../controllers/event.controller');

router.use(protect);

router.get('/', getEvents);
router.get('/my-registrations', authorize('student'), getMyRegistrations);
router.post('/', authorize('alumni', 'admin'), createEvent);
router.put('/:id/close', authorize('alumni', 'admin'), closeEvent);
router.post('/:id/register', authorize('student'), registerForEvent);
router.delete('/:id/register', authorize('student'), cancelEventRegistration);

module.exports = router;
