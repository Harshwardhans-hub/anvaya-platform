const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getAvailablePartners,
  getConversations,
  getThread,
  sendMessage,
} = require('../controllers/message.controller');

router.use(protect);

router.get('/partners', getAvailablePartners);
router.get('/conversations', getConversations);
router.get('/:userId', getThread);
router.post('/', sendMessage);

module.exports = router;
